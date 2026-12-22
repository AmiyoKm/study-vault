import type { IAppPageProps } from "@/components/layout/AppPage/AppPage.interfaces.ts";
import { Container } from "@/components/layout/Container/index.ts";
import { Heading } from "@/components/layout/Heading/index.ts";

export function AppPage({ title, children }: IAppPageProps) {
  return (
    <main className="py-8 sm:py-12">
      <Container>
        <Heading>{title}</Heading>
        {children}
      </Container>
    </main>
  );
}
