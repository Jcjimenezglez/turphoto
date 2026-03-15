import { CheckoutSuccessClient } from "@/components/checkout-success-client";

type Props = {
  searchParams: Promise<{
    session_id?: string;
  }>;
};

export default async function CheckoutSuccessPage({ searchParams }: Props) {
  const params = await searchParams;
  return <CheckoutSuccessClient sessionId={params.session_id?.trim() ?? ""} />;
}
