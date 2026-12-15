"use client";

import React, { useEffect, useRef } from "react";
import { Lang, getStoredLanguage } from "@/lib/i18n";
import { translateToEn } from "@/lib/translations-en";

const ATTRS_TO_TRANSLATE = ["placeholder", "title", "aria-label"] as const;

export const LanguageTranslator: React.FC = () => {
  const originalTextMap = useRef(new WeakMap<Text, string>());
  const lastTranslatedMap = useRef(new WeakMap<Text, string>());
  const originalAttrMap = useRef(new WeakMap<Element, Record<string, string>>());
  const originalDirMap = useRef(new WeakMap<Element, string>());
  const flippedTextAlignSet = useRef(new WeakSet<Element>());
  const langRef = useRef<Lang>("ar");
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const applyToElementTree = (root: Node, targetLang: Lang) => {
      if (typeof document === "undefined") return;

      // 1. Handle dir="rtl" -> "ltr" on containers
      if (root instanceof Element || root === document.body) {
        const container = root === document.body ? document.body : (root as Element);
        const dirEls = container.querySelectorAll("[dir]");
        dirEls.forEach((el) => {
          const currentDir = el.getAttribute("dir");
          if (targetLang === "en") {
            if (currentDir === "rtl") {
              if (!originalDirMap.current.has(el)) {
                originalDirMap.current.set(el, "rtl");
              }
              el.setAttribute("dir", "ltr");
            }
          } else {
            const origDir = originalDirMap.current.get(el);
            if (origDir && currentDir !== origDir) {
              el.setAttribute("dir", origDir);
            }
          }
        });

        // Flip text-right -> text-left for LTR English
        if (targetLang === "en") {
          container.querySelectorAll(".text-right").forEach((el) => {
            el.classList.remove("text-right");
            el.classList.add("text-left");
            flippedTextAlignSet.current.add(el);
          });
        } else {
          container.querySelectorAll(".text-left").forEach((el) => {
            if (flippedTextAlignSet.current.has(el)) {
              el.classList.remove("text-left");
              el.classList.add("text-right");
              flippedTextAlignSet.current.delete(el);
            }
          });
        }
      }

      // 2. Handle text nodes safely without clobbering React re-renders
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let node: Node | null = walker.nextNode();
      while (node) {
        const textNode = node as Text;
        const parentTag = textNode.parentElement?.tagName;
        if (
          parentTag &&
          parentTag !== "SCRIPT" &&
          parentTag !== "STYLE" &&
          parentTag !== "TEXTAREA" &&
          parentTag !== "CODE"
        ) {
          const current = textNode.nodeValue || "";
          if (targetLang === "en") {
            if (/[\u0600-\u06FF]/.test(current)) {
              const lastTranslated = lastTranslatedMap.current.get(textNode);
              // Only save original Arabic if React updated the node or it's newly seen
              if (!originalTextMap.current.has(textNode) || current !== lastTranslated) {
                originalTextMap.current.set(textNode, current);
              }
              const translated = translateToEn(current);
              if (translated !== current) {
                lastTranslatedMap.current.set(textNode, translated);
                textNode.nodeValue = translated;
              }
            }
          } else {
            const orig = originalTextMap.current.get(textNode);
            const lastTranslated = lastTranslatedMap.current.get(textNode);
            // Restore original Arabic only when node still holds our translation (avoid overwriting React updates)
            if (orig !== undefined && lastTranslated !== undefined && current === lastTranslated && current !== orig) {
              textNode.nodeValue = orig;
              lastTranslatedMap.current.delete(textNode);
            } else if (/[\u0600-\u06FF]/.test(current)) {
              lastTranslatedMap.current.delete(textNode);
              originalTextMap.current.delete(textNode);
            }
          }
        }
        node = walker.nextNode();
      }

      // 3. Handle attributes (placeholder, title, aria-label)
      if (root instanceof Element || root === document.body) {
        const container = root === document.body ? document.body : (root as Element);
        const attrSelector = ATTRS_TO_TRANSLATE.map((a) => `[${a}]`).join(",");
        const elements = container.querySelectorAll(attrSelector);
        elements.forEach((el) => {
          ATTRS_TO_TRANSLATE.forEach((attr) => {
            const val = el.getAttribute(attr);
            if (!val) return;
            if (targetLang === "en") {
              if (/[\u0600-\u06FF]/.test(val)) {
                const record = originalAttrMap.current.get(el) || {};
                if (record[attr] === undefined) {
                  record[attr] = val;
                  originalAttrMap.current.set(el, record);
                }
                const translated = translateToEn(val);
                if (translated !== val) {
                  el.setAttribute(attr, translated);
                }
              }
            } else {
              const record = originalAttrMap.current.get(el);
              if (record && record[attr] !== undefined && val !== record[attr]) {
                el.setAttribute(attr, record[attr]);
              }
            }
          });
        });
      }
    };

    const runTranslation = (targetLang: Lang) => {
      langRef.current = targetLang;
      document.documentElement.lang = targetLang;
      document.documentElement.dir = targetLang === "ar" ? "rtl" : "ltr";
      if (document.body) {
        applyToElementTree(document.body, targetLang);
      }
    };

    // Initial run
    const initial = getStoredLanguage();
    runTranslation(initial);

    // Observe dynamic DOM updates when in English mode
    const observer = new MutationObserver(() => {
      if (langRef.current !== "en") return;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        if (document.body) {
          applyToElementTree(document.body, "en");
        }
      });
    });

    if (document.body) {
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true,
      });
    }

    const onLangChanged = (e: Event) => {
      const detail = (e as CustomEvent<Lang>).detail;
      if (detail === "ar" || detail === "en" || detail === "fr") {
        runTranslation(detail);
      }
    };

    window.addEventListener("site_lang_changed", onLangChanged);
    return () => {
      observer.disconnect();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      window.removeEventListener("site_lang_changed", onLangChanged);
    };
  }, []);

  return null;
};

