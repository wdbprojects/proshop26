import { cn } from "cn";
import { ReactNode } from "react";

export const CenteredPage = ({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) => {
  return (
    <div
      className={cn(
        "flex min-h-[70svh] w-full items-center justify-center p-4",
        className,
      )}
    >
      {children}
    </div>
  );
};

export default CenteredPage;
