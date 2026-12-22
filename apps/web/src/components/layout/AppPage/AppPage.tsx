import type { IAppPageProps } from "@/components/layout/AppPage/AppPage.interfaces.ts";
import { Container } from "@/components/layout/Container/index.ts";
import { PageBar } from "@/components/layout/PageBar/index.ts";

export function AppPage({ title, action, children }: IAppPageProps) {
  return (
    <>
      <title>{title}</title>
      <PageBar title={title} action={action} />
      <div className="py-6 sm:py-8">
        <Container>{children}</Container>
      </div>
    </>
  );
}
