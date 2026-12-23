import { Link } from "@tanstack/react-router";

import { useDashboard } from "@/api/dashboard/dashboard.queries.ts";
import { QueryState } from "@/components/feedback/QueryState/index.ts";
import { AppPage } from "@/components/layout/AppPage/index.ts";
import { Button } from "@/components/ui/button.tsx";
import { ContinueCard } from "@/features/library/components/dashboard/ContinueCard/index.ts";
import { ItemSection } from "@/features/library/components/dashboard/ItemSection/index.ts";
import { NextSection } from "@/features/library/components/dashboard/NextSection/index.ts";
import { TopicSection } from "@/features/library/components/dashboard/TopicSection/index.ts";
import { WatchSection } from "@/features/library/components/dashboard/WatchSection/index.ts";
import { ListEmpty } from "@/features/library/components/list/ListEmpty/index.ts";
import {
  findNewItems,
  toAddedNote,
  toOpenedNote,
  toReviewLabel,
} from "@/features/library/containers/dashboard/DashboardContainer/DashboardContainer.helpers.ts";

export function DashboardContainer() {
  const query = useDashboard();
  const dueCardCount = query.data?.dueCardCount ?? 0;
  return (
    <AppPage
      title="Dashboard"
      action={
        dueCardCount > 0 && (
          <Button size="sm" nativeButton={false} render={<Link to="/review" />}>
            {toReviewLabel(dueCardCount)}
          </Button>
        )
      }
    >
      <QueryState query={query} errorTitle="Could not load the dashboard">
        {(dashboard) => {
          const [lastItem, ...recentItems] = dashboard.recentItems;
          if (dashboard.topics.length === 0) {
            return <ListEmpty title="No materials" />;
          }
          return (
            <>
              {lastItem && <ContinueCard item={lastItem} />}
              <WatchSection videos={dashboard.startedVideos} />
              <NextSection nextItems={dashboard.nextItems} reviewItems={dashboard.reviewItems} />
              <TopicSection {...dashboard} />
              <div className="grid auto-cols-fr grid-cols-1 gap-8 lg:grid-flow-col">
                <ItemSection title="Recently opened" items={recentItems} toNote={toOpenedNote} />
                <ItemSection
                  title="Recently added"
                  items={findNewItems(dashboard)}
                  toNote={toAddedNote}
                />
              </div>
            </>
          );
        }}
      </QueryState>
    </AppPage>
  );
}
