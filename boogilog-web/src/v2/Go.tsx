import type { AnchorHTMLAttributes, MouseEvent } from "react";
import { Link } from "react-router-dom";

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & { href?: string };

/** 시안의 링크. /v2 로 시작하면 라우터 이동, http면 새 탭, #이면 이동 없이 onClick만. */
export function Go({ href = "#", children, onClick, ...rest }: Props) {
  if (href.startsWith("/")) {
    return (
      <Link to={href} onClick={onClick} {...rest}>
        {children}
      </Link>
    );
  }
  if (href === "#") {
    return (
      <a
        href="#"
        onClick={(e: MouseEvent<HTMLAnchorElement>) => {
          e.preventDefault();
          onClick?.(e);
        }}
        {...rest}
      >
        {children}
      </a>
    );
  }
  return (
    <a href={href} target="_blank" rel="noreferrer" onClick={onClick} {...rest}>
      {children}
    </a>
  );
}
