import { forwardRef } from "react";
import { useRouter } from "@/lib/route";

type Props = React.AnchorHTMLAttributes<HTMLAnchorElement> & { to: string };

/** In-app link: a real <a href> (works with middle-click, copy link, no JS) that navigates without a reload. */
const Link = forwardRef<HTMLAnchorElement, Props>(function Link({ to, onClick, ...rest }, ref) {
  const { navigate } = useRouter();
  return (
    <a
      ref={ref}
      href={to}
      onClick={(event) => {
        onClick?.(event);
        if (
          event.defaultPrevented ||
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey ||
          rest.target === "_blank"
        ) {
          return;
        }
        event.preventDefault();
        navigate(to);
      }}
      {...rest}
    />
  );
});

export default Link;
