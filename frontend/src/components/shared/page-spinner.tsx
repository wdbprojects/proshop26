import React from "react";
import { Spinner } from "@/components/ui/spinner";

const PageSpinner = () => {
  return (
    <div className="bg-background fixed inset-x-0 top-14 bottom-0 z-40 flex items-center justify-center">
      <Spinner className="text-primary size-12" />
    </div>
  );
};

export default PageSpinner;
