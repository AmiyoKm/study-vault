import { TOPIC_ICONS } from "@/api/topics/topics.constants.ts";
import { TopicIcon } from "@/components/topic/TopicIcon/index.ts";
import { toDefaultIcon } from "@/components/topic/TopicIcon/TopicIcon.helpers.ts";
import { Button } from "@/components/ui/button.tsx";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog.tsx";
import { FieldError } from "@/components/ui/field.tsx";
import type { IIconPickerProps } from "@/features/navigation/components/topic/IconPicker/IconPicker.interfaces.ts";

export function IconPicker({ topic, error, isBusy, onPick, onClose }: IIconPickerProps) {
  const { name } = topic;
  const current = topic.icon ?? toDefaultIcon(name);
  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{name} icon</DialogTitle>
        </DialogHeader>
        <div className="flex flex-wrap gap-1">
          {TOPIC_ICONS.map((icon) => (
            <Button
              key={icon}
              variant="ghost"
              size="icon-lg"
              title={icon}
              aria-label={icon}
              aria-pressed={icon === current}
              disabled={isBusy}
              className="aria-pressed:bg-secondary"
              onClick={() => onPick(icon)}
            >
              <TopicIcon topic={name} icon={icon} />
            </Button>
          ))}
        </div>
        <FieldError>{error}</FieldError>
      </DialogContent>
    </Dialog>
  );
}
