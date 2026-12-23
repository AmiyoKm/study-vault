import { useCurrentWeek } from "@/api/weeks/weeks.queries.ts";
import { ListEmpty } from "@/components/feedback/ListEmpty/index.ts";
import { QueryState } from "@/components/feedback/QueryState/index.ts";
import { AppPage } from "@/components/layout/AppPage/index.ts";
import { Section } from "@/components/layout/Section/index.ts";
import { BlockContainer } from "@/features/plan/containers/block/BlockContainer/index.ts";
import { toWeekNote } from "@/features/plan/containers/block/PlanContainer/PlanContainer.helpers.ts";
import { PushContainer } from "@/features/plan/containers/push/PushContainer/index.ts";
import { SentTasksContainer } from "@/features/plan/containers/task/SentTasksContainer/index.ts";

export function PlanContainer() {
  const query = useCurrentWeek();
  return (
    <AppPage title="Plan" action={<PushContainer />}>
      <QueryState query={query} errorTitle="Could not load the plan">
        {(week) => {
          const { blocks, today, laterDays } = week;
          const todayBlocks = blocks.filter(({ day }) => day === today);
          const otherBlocks = blocks.filter(({ day }) => day !== today);
          if (blocks.length === 0) {
            return <ListEmpty title="No plan yet" />;
          }
          return (
            <>
              <Section title="Today">
                {todayBlocks.length === 0 && (
                  <p className="text-muted-foreground text-sm">No block today</p>
                )}
                {todayBlocks.map((block) => (
                  <BlockContainer key={block.id} block={block} laterDays={laterDays} />
                ))}
              </Section>
              <Section title="This week" note={toWeekNote(week)}>
                <div className="grid grid-cols-1 items-start gap-3 md:grid-cols-2">
                  {otherBlocks.map((block) => (
                    <BlockContainer key={block.id} block={block} laterDays={laterDays} />
                  ))}
                </div>
              </Section>
            </>
          );
        }}
      </QueryState>
      <SentTasksContainer />
    </AppPage>
  );
}
