import type { EngineeringApproach as EngineeringApproachContent } from "@/content";
import { icons } from "lucide-react";
import { ContentCard, MarkdownContent } from "..";

type EngineeringApproachProps = Pick<EngineeringApproachContent, "items">;

export const EngineeringApproach = ({ items }: EngineeringApproachProps) => (
  <div className="grid gap-4 sm:grid-cols-2">
    {items.map((item) => {
      const Icon = icons[item.icon];

      return (
        <ContentCard
          key={item.heading}
          compact
          heading={
            <span className="flex items-start gap-3">
              <Icon
                aria-hidden="true"
                className="mt-1 h-5 w-5 shrink-0 text-cyan-300"
              />
              <span>{item.heading}</span>
            </span>
          }
        >
          <MarkdownContent
            content={item.body}
            paragraphClassName="!mt-3 !text-sm !leading-6"
          />
        </ContentCard>
      );
    })}
  </div>
);
