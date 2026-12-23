import { useNavigate, useSearch } from "@tanstack/react-router";
import { useState } from "react";

import { useCards } from "@/api/cards/cards.queries.ts";
import type { TCard } from "@/api/cards/cards.types.ts";
import { QueryState } from "@/components/feedback/QueryState/index.ts";
import { AppPage } from "@/components/layout/AppPage/index.ts";
import { ListEmpty } from "@/features/library/components/list/ListEmpty/index.ts";
import { PageControls } from "@/features/library/components/list/PageControls/index.ts";
import { CardTile } from "@/features/library/components/review/CardTile/index.ts";
import { FilterSelect } from "@/features/library/components/search/FilterSelect/index.ts";
import { TRAP_FILTER } from "@/features/library/containers/review/CardsContainer/CardsContainer.constants.ts";
import { toFilterValue } from "@/features/library/containers/review/CardsContainer/CardsContainer.helpers.ts";
import { DeleteCardContainer } from "@/features/library/containers/review/DeleteCardContainer/index.ts";
import { EditCardContainer } from "@/features/library/containers/review/EditCardContainer/index.ts";

export function CardsContainer() {
  const filters = useSearch({ from: "/cards" });
  const navigate = useNavigate({ from: "/cards" });
  const query = useCards(filters);
  const [editedCard, setEditedCard] = useState<TCard | null>(null);
  const [deletedCard, setDeletedCard] = useState<TCard | null>(null);
  return (
    <AppPage title="Cards">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <FilterSelect
          label="Cards"
          allLabel="All cards"
          value={toFilterValue(filters)}
          options={[TRAP_FILTER]}
          onChange={(value) =>
            void navigate({ search: { isTrap: value === TRAP_FILTER || undefined } })
          }
        />
      </div>
      <QueryState query={query} errorTitle="Could not load the cards">
        {({ cards, ...pages }) => {
          if (pages.total === 0 && filters.isTrap) {
            return <ListEmpty title="No traps" onClear={() => void navigate({ search: {} })} />;
          }
          if (pages.total === 0) {
            return <ListEmpty title="No cards" />;
          }
          return (
            <>
              <div className="grid grid-cols-1 items-start gap-3 md:grid-cols-2">
                {cards.map((card) => (
                  <CardTile
                    key={card.id}
                    card={card}
                    onEdit={setEditedCard}
                    onDelete={setDeletedCard}
                  />
                ))}
              </div>
              <PageControls
                {...pages}
                isPlaceholderData={query.isPlaceholderData}
                onPageChange={(next, replace = false) =>
                  void navigate({ search: { ...filters, page: next }, replace })
                }
              />
            </>
          );
        }}
      </QueryState>
      {editedCard && <EditCardContainer card={editedCard} onClose={() => setEditedCard(null)} />}
      {deletedCard && (
        <DeleteCardContainer card={deletedCard} onClose={() => setDeletedCard(null)} />
      )}
    </AppPage>
  );
}
