import type { ComponentProps } from "react";

type LinkProps = ComponentProps<"a"> & { href: string };

export function Link({ href, ...props }: LinkProps) {
  return <a href={href} tabIndex={0} {...props} />;
}
