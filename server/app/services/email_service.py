import logging
import os
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from pathlib import Path
from typing import Optional
import httpx
from jinja2 import Environment, FileSystemLoader, select_autoescape

from app.core.config import settings

logger = logging.getLogger(__name__)

# Initialisation du moteur de templates Jinja2
TEMPLATES_DIR = Path(__file__).resolve().parent.parent / "templates" / "emails"
jinja_env = Environment(
    loader=FileSystemLoader(str(TEMPLATES_DIR)),
    autoescape=select_autoescape(["html", "xml"]),
)


class EmailService:
    @property
    def api_url(self) -> str:
        return settings.BREVO_API_URL

    @classmethod
    def render_otp_template(cls, to_email: str, otp_code: str, to_name: Optional[str] = None) -> str:
        """Génère le contenu HTML de l'email à partir du fichier template app/templates/emails/otp_verification.html."""
        template_name = "otp_verification.html"
        verification_link = ""
        if settings.FRONTEND_URL:
            verification_link = f"{settings.FRONTEND_URL.rstrip('/')}/verify-otp?email={to_email}&code={otp_code}"

        context = {
            "school_name": settings.BREVO_SENDER_NAME,
            "student_name": to_name or "Chèr(e) élève",
            "otp_code": otp_code,
            "expire_minutes": settings.OTP_EXPIRE_MINUTES,
            "verification_link": verification_link,
            "frontend_url": settings.FRONTEND_URL,
        }

        try:
            template = jinja_env.get_template(template_name)
            return template.render(**context)
        except Exception as e:
            logger.warning("Template %s introuvable (%s), utilisation du gabarit par défaut.", template_name, e)
            return f"<p>Votre code de vérification est : <strong>{otp_code}</strong> (valable {settings.OTP_EXPIRE_MINUTES} minutes).</p>"

    @classmethod
    def send_via_smtp(cls, to_email: str, subject: str, html_content: str) -> bool:
        """Envoie l'email en utilisant un serveur SMTP standard (Gmail, Outlook, Hostinger, etc.)."""
        try:
            smtp_host = settings.SMTP_HOST.strip() if settings.SMTP_HOST else ""
            smtp_user = settings.SMTP_USER.strip() if settings.SMTP_USER else ""
            smtp_password = settings.SMTP_PASSWORD.strip() if settings.SMTP_PASSWORD else ""
            from_email = settings.SMTP_FROM_EMAIL.strip() if settings.SMTP_FROM_EMAIL else smtp_user

            if not smtp_host or not smtp_user or not smtp_password:
                return False

            msg = MIMEMultipart("alternative")
            msg["Subject"] = subject
            msg["From"] = f"{settings.SMTP_FROM_NAME} <{from_email}>"
            msg["To"] = to_email

            part = MIMEText(html_content, "html", "utf-8")
            msg.attach(part)

            server = smtplib.SMTP(smtp_host, settings.SMTP_PORT, timeout=15)
            if settings.SMTP_USE_TLS:
                server.starttls()
            server.login(smtp_user, smtp_password)
            server.sendmail(from_email, [to_email], msg.as_string())
            server.quit()
            logger.info("✅ Email OTP envoyé avec succès via SMTP à %s", to_email)
            return True
        except Exception as e:
            logger.error("❌ Erreur envoi SMTP à %s : %s", to_email, e)
            return False

    @classmethod
    def send_otp_email(cls, to_email: str, otp_code: str, to_name: Optional[str] = None) -> bool:
        """Envoie un code OTP à l'adresse email spécifiée via SMTP ou Brevo."""
        subject = f"{otp_code} هو رمز التحقق الخاص بك - {settings.BREVO_SENDER_NAME}"
        html_content = cls.render_otp_template(to_email=to_email, otp_code=otp_code, to_name=to_name)

        # 1. Tentative par SMTP si configuré
        if settings.SMTP_HOST and settings.SMTP_USER and settings.SMTP_PASSWORD:
            smtp_success = cls.send_via_smtp(to_email=to_email, subject=subject, html_content=html_content)
            if smtp_success:
                return True

        # 2. Tentative via l'API Brevo v3 si clé configurée
        api_key = settings.BREVO_API_KEY.strip() if settings.BREVO_API_KEY else ""
        if api_key:
            payload = {
                "sender": {
                    "name": settings.BREVO_SENDER_NAME,
                    "email": settings.BREVO_SENDER_EMAIL,
                },
                "to": [
                    {
                        "email": to_email,
                        "name": to_name or to_email,
                    }
                ],
                "subject": subject,
                "htmlContent": html_content,
            }

            headers = {
                "accept": "application/json",
                "api-key": api_key,
                "content-type": "application/json",
            }

            try:
                with httpx.Client(timeout=10.0) as client:
                    response = client.post(settings.BREVO_API_URL, json=payload, headers=headers)
                    if response.status_code in (200, 201, 202):
                        logger.info("✅ Email OTP envoyé avec succès via Brevo à %s", to_email)
                        return True
                    else:
                        logger.error("❌ Échec envoi email Brevo (%s): %s", response.status_code, response.text)
            except Exception as e:
                logger.error("❌ Exception lors de l'appel Brevo API : %s", e)

        # 3. Log console pour le suivi
        logger.warning(
            "[EMAIL SERVICE] Ni Brevo API Key ni SMTP complets ne sont configurés dans .env."
        )
        print("\n" + "=" * 50)
        print("  [*] CODE OTP GÉNÉRÉ POUR L'UTILISATEUR")
        print(f"  [-] Destinataire : {to_email}")
        print(f"  [+] Code OTP     : {otp_code}")
        print(f"  [-] Validité     : {settings.OTP_EXPIRE_MINUTES} minutes")
        print("=" * 50 + "\n")
        return True


    @classmethod
    def send_credentials_email(
        cls, 
        to_email: str, 
        username: str, 
        password: str, 
        full_name: str, 
        branch_name: str,
        reservation_code: str
    ) -> bool:
        """Envoie les identifiants d'accès au portail étudiant par email via Brevo ou SMTP."""
        login_url = f"{settings.FRONTEND_URL.rstrip('/')}/login" if settings.FRONTEND_URL else "http://localhost:8080/login"
        student_portal_url = f"{settings.FRONTEND_URL.rstrip('/')}/student" if settings.FRONTEND_URL else "http://localhost:8080/student"

        subject = f"بيانات الدخول إلى فضاء الطالب الأكاديمي - {settings.BREVO_SENDER_NAME}"
        
        html_content = f"""
        <!DOCTYPE html>
        <html dir="rtl" lang="ar">
        <head>
          <meta charset="utf-8">
          <style>
            body {{ font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f7f4fa; margin: 0; padding: 20px; color: #2D0C4E; direction: rtl; }}
            .card {{ background: #ffffff; max-width: 600px; margin: 0 auto; border-radius: 20px; overflow: hidden; box-shadow: 0 10px 25px rgba(45,12,78,0.1); border: 1px solid #ebdcf5; }}
            .header {{ background: linear-gradient(135deg, #2D0C4E, #5b1b9e); color: #ffffff; padding: 35px 25px; text-align: center; }}
            .header h1 {{ margin: 0 0 10px 0; font-size: 22px; color: #F6CF57; }}
            .header p {{ margin: 0; font-size: 14px; opacity: 0.9; }}
            .body {{ padding: 30px 25px; line-height: 1.7; }}
            .greeting {{ font-size: 16px; font-weight: bold; margin-bottom: 15px; }}
            .creds-box {{ background-color: #faf5fc; border: 2px dashed #8957BD; border-radius: 14px; padding: 20px; margin: 25px 0; text-align: center; }}
            .cred-row {{ margin: 10px 0; font-size: 15px; }}
            .cred-label {{ color: #6b7280; font-size: 13px; display: block; margin-bottom: 3px; }}
            .cred-value {{ font-family: monospace; font-size: 18px; font-weight: bold; color: #2D0C4E; background: #fff; padding: 6px 16px; border-radius: 8px; display: inline-block; border: 1px solid #e5e7eb; }}
            .btn {{ display: inline-block; background-color: #2D0C4E; color: #F6CF57 !important; text-decoration: none; font-weight: bold; padding: 14px 32px; border-radius: 30px; font-size: 15px; margin-top: 15px; text-align: center; }}
            .info-box {{ background-color: #f0fdf4; border: 1px solid #bbf7d0; color: #166534; border-radius: 12px; padding: 15px; font-size: 13px; margin-top: 20px; }}
            .footer {{ background-color: #fbf9fd; padding: 20px; text-align: center; font-size: 12px; color: #9ca3af; border-top: 1px solid #f3e8ff; }}
          </style>
        </head>
        <body>
          <div class="card">
            <div class="header">
              <h1>{settings.BREVO_SENDER_NAME}</h1>
              <p>تأكيد الحجز وتفعيل فضاء متابعة الملف الأكاديمي</p>
            </div>
            <div class="body">
              <div class="greeting">مرحباً بك، {full_name} 👋</div>
              <p>يسعدنا إعلامك بأنه تم تأكيد حجز مقعدك بنجاح تحت رقم الحجز المرجعي <strong>#{reservation_code}</strong> لدى <strong>{branch_name}</strong>.</p>
              <p>تم إنشاء حساب رسمي خاص بك للولوج إلى <strong>فضاء الطالب</strong> ومتابعة تقدّم معالجة وتدقيق ملفك الإداري من قبل إدارة الفرع لحظة بلحظة:</p>
              
              <div class="creds-box">
                <div class="cred-row">
                  <span class="cred-label">اسم المستخدم (أو البريد الإلكتروني):</span>
                  <span class="cred-value" dir="ltr">{username}</span>
                </div>
                <div class="cred-row">
                  <span class="cred-label">كلمة المرور المؤقتة:</span>
                  <span class="cred-value" dir="ltr">{password}</span>
                </div>
              </div>

              <div style="text-align: center;">
                <a href="{login_url}" class="btn">تسجيل الدخول إلى فضاء الطالب الأكاديمي</a>
              </div>

              <div class="info-box">
                📌 <strong>ملاحظة هامة:</strong> ملفك الإداري ووثائقك الآن قيد المعالجة والتدقيق لدى أمانة الفرع. يرجى التوجه إلى الفرع خلال مهلة 48 ساعة لتسوية المستحقات واستلام بطاقة الطالب.
              </div>
            </div>
            <div class="footer">
              معهد الفصاحة الدولي للغات الحية والترجمة • {branch_name}<br>
              هذه الرسالة آلية، يرجى عدم الرد عليها مباشرة.
            </div>
          </div>
        </body>
        </html>
        """

        # 1. Tentative par SMTP si configuré
        if settings.SMTP_HOST and settings.SMTP_USER and settings.SMTP_PASSWORD:
            smtp_success = cls.send_via_smtp(to_email=to_email, subject=subject, html_content=html_content)
            if smtp_success:
                return True

        # 2. Tentative via l'API Brevo v3 si clé configurée
        api_key = settings.BREVO_API_KEY.strip() if settings.BREVO_API_KEY else ""
        if api_key:
            payload = {
                "sender": {
                    "name": settings.BREVO_SENDER_NAME,
                    "email": settings.BREVO_SENDER_EMAIL,
                },
                "to": [
                    {
                        "email": to_email,
                        "name": full_name or to_email,
                    }
                ],
                "subject": subject,
                "htmlContent": html_content,
            }
            headers = {
                "accept": "application/json",
                "api-key": api_key,
                "content-type": "application/json",
            }
            try:
                with httpx.Client(timeout=10.0) as client:
                    response = client.post(settings.BREVO_API_URL, json=payload, headers=headers)
                    if response.status_code in (200, 201, 202):
                        logger.info("✅ Email identifiants envoyé avec succès via Brevo à %s", to_email)
                        return True
                    else:
                        logger.error("❌ Échec envoi email Brevo (%s): %s", response.status_code, response.text)
            except Exception as e:
                logger.error("❌ Exception lors de l'appel Brevo API : %s", e)

        print("\n" + "=" * 50)
        print("  [*] IDENTIFIANTS ÉTUDIANT CRÉÉS")
        print(f"  [-] Destinataire : {to_email}")
        print(f"  [+] Identifiant  : {username}")
        print(f"  [+] Mot de passe : {password}")
        print("=" * 50 + "\n")
        return True

    @classmethod
    def send_registration_confirmation_email(
        cls,
        to_email: str,
        student_name: str,
        pre_code: str,
        branch_name: str,
        track_name: str,
        group_code: str,
        fee_amount: float,
    ) -> bool:
        """Envoie un email de confirmation de pré-inscription avec les détails de réservation."""
        subject = f"تأكيد استلام طلب التسجيل ({pre_code}) - {settings.BREVO_SENDER_NAME}"
        html_content = f"""
        <div dir="rtl" style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #ffe7ff; border-radius: 16px; overflow: hidden; background: #ffffff;">
          <div style="background: #2f003b; color: #ffffff; padding: 24px; text-align: center;">
            <h2 style="margin: 0; color: #fee083;">تم استلام وتأكيد طلب التسجيل بنجاح</h2>
            <p style="margin: 8px 0 0; font-size: 13px; color: #f5d8ff;">{settings.BREVO_SENDER_NAME}</p>
          </div>
          <div style="padding: 24px; color: #291230; font-size: 14px; line-height: 1.8;">
            <p>مرحباً <strong>{student_name}</strong>،</p>
            <p>نشكرك على التسجيل في المعهد الدولي لتعليم اللغات. تم حفظ طلبك وحجز مقعدك الأولي بنجاح:</p>
            <div style="background: #fff7fb; border: 1px solid #ffe7ff; border-radius: 12px; padding: 16px; margin: 16px 0;">
              <p style="margin: 4px 0;"><strong>رمز الحجز المرجعي:</strong> <span style="color: #4a1257; font-family: monospace;">{pre_code}</span></p>
              <p style="margin: 4px 0;"><strong>الفرع / النمط:</strong> {branch_name}</p>
              <p style="margin: 4px 0;"><strong>المسار التعليمي:</strong> {track_name}</p>
              <p style="margin: 4px 0;"><strong>الفوج:</strong> <span style="font-family: monospace;">{group_code}</span></p>
              <p style="margin: 4px 0;"><strong>المبلغ الإجمالي:</strong> <strong style="color: #047857;">{int(round(fee_amount)):,} دج</strong></p>
            </div>
            <p style="font-size: 13px; color: #4e444e;">يرجى التوجه إلى إدارة الفرع خلال <strong>48 ساعة</strong> مصحوباً برمز الحجز المرجعي لإتمام تسديد الرسوم وتثبيت المقعد نهائياً.</p>
          </div>
        </div>
        """

        if settings.SMTP_HOST and settings.SMTP_USER and settings.SMTP_PASSWORD:
            if cls.send_via_smtp(to_email=to_email, subject=subject, html_content=html_content):
                return True

        api_key = settings.BREVO_API_KEY.strip() if settings.BREVO_API_KEY else ""
        if api_key:
            payload = {
                "sender": {
                    "name": settings.BREVO_SENDER_NAME,
                    "email": settings.BREVO_SENDER_EMAIL,
                },
                "to": [{"email": to_email, "name": student_name or to_email}],
                "subject": subject,
                "htmlContent": html_content,
            }
            headers = {
                "accept": "application/json",
                "api-key": api_key,
                "content-type": "application/json",
            }
            try:
                with httpx.Client(timeout=10.0) as client:
                    response = client.post(settings.BREVO_API_URL, json=payload, headers=headers)
                    if response.status_code in (200, 201, 202):
                        logger.info("✅ Email confirmation inscription envoyé via Brevo à %s", to_email)
                        return True
                    logger.error("❌ Échec confirmation inscription Brevo (%s): %s", response.status_code, response.text)
            except Exception as e:
                logger.error("❌ Exception confirmation inscription Brevo : %s", e)

        return False


email_service = EmailService()

