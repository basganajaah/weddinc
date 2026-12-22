"use client";

import { Minus, Plus } from "lucide-react";
import { useState } from "react";
import type { FaqItem } from "../content/faq";

type FaqAccordionProps = {
  items: readonly FaqItem[];
};

/**
 * Accessible accordion. The first item is open by default; answers are plain
 * text so there is no rich-HTML injection surface.
 */
export function FaqAccordion({ items }: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="mk-faq-list">
      {items.map((item, index) => {
        const isOpen = openIndex === index;
        const panelId = `mk-faq-panel-${index}`;
        const buttonId = `mk-faq-button-${index}`;

        return (
          <div className="mk-faq-item" data-open={isOpen ? "true" : "false"} key={item.question}>
            <h3 className="mk-faq-question">
              <button
                aria-controls={panelId}
                aria-expanded={isOpen}
                className="mk-faq-trigger"
                id={buttonId}
                onClick={() => setOpenIndex(isOpen ? null : index)}
                type="button"
              >
                <span>{item.question}</span>
                <span aria-hidden="true" className="mk-faq-icon">
                  {isOpen ? <Minus size={18} /> : <Plus size={18} />}
                </span>
              </button>
            </h3>
            <div
              aria-labelledby={buttonId}
              className="mk-faq-panel"
              hidden={!isOpen}
              id={panelId}
              role="region"
            >
              <p>{item.answer}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
