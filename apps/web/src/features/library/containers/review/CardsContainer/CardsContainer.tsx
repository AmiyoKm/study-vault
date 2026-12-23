import { useNavigate, useSearch } from "@tanstack/react-router";
import { useState } from "react";

import { useCards } from "@/api/cards/cards.queries.ts";
import type { TCard } from "@/api/cards/cards.types.ts";
import { QueryState } from "@/components/feedback/QueryState/index.ts";
import { AppPage } from "@/components/layout/AppPage/index.ts";
import { ListEmpty } from "@/features/library/components/list/ListEmpty/index.ts";
import { PageControls } from "@/features/library/components/list/PageControls/index.ts";
import { CardTile } from "@/features/library/components/review/CardTile/index.ts";
import { DeleteCardContainer } from "@/features/library/containers/review/DeleteCardContainer/index.ts";
import { EditCardContainer } from "@/features/library/containers/review/EditCardContainer/index.ts";

export function CardsContainer() {
  const { page } = useSearch({ from: "/cards" });
  const navigate = useNavigate({ from: "/cards" });
  const query = useCards(page);
  const [editedCard, setEditedCard] = useState<TCard | null>(null);
  const [deletedCard, setDeletedCard] = useState<TCard | null>(null);
  return (
    <AppPage title="Cards">
      <QueryState query={query} errorTitle="Could not load the cards">
        {({ cards, ...pages }) => {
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
                  void navigate({ search: { page: next }, replace })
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
