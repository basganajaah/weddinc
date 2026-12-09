import type { ReactNode } from "react";
import { InvitationReveal } from "./invitation-reveal";

type InvitationSectionProps = {
  id: string;
  title: string;
  eyebrow?: string;
  ornament?: ReactNode;
  children: ReactNode;
};

export function InvitationSection({
  id,
  title,
  eyebrow,
  ornament,
  children,
}: InvitationSectionProps) {
  return (
    <section
      aria-labelledby={`${id}-heading`}
      className="invitation-section"
      data-invitation-section={id}
      id={id}
    >
      <InvitationReveal>
        <div className="invitation-section-header">
          {eyebrow && <p className="invitation-section-eyebrow">{eyebrow}</p>}
          <h2
            className="invitation-section-heading"
            data-invitation-heading
            id={`${id}-heading`}
          >
            {title}
          </h2>
          {ornament}
        </div>
        {children}
      </InvitationReveal>
    </section>
  );
}
