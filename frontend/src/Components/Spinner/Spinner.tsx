import React from "react";

type Props = {
  isLoading?: boolean;
};

// Indicator de încărcare în culoarea aplicației
const Spinner = ({ isLoading = true }: Props) => {
  if (!isLoading) return null;
  return (
    <div className="flex w-full justify-center py-16" role="status" aria-label="Se încarcă" data-testid="loader">
      <span className="h-9 w-9 animate-spin rounded-full border-[3px] border-line border-t-brand" />
    </div>
  );
};

export default Spinner;
