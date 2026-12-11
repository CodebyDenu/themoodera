"use client";

import React from "react";
import Link from "next/link";
import { motion, type HTMLMotionProps } from "framer-motion";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "secondary-light"
  | "purchase"
  | "light-hero";

interface BaseProps {
  variant?: ButtonVariant;
  children: React.ReactNode;
  className?: string;
  withArrow?: boolean;
}

type ButtonAsButton = BaseProps &
  Omit<HTMLMotionProps<"button">, keyof BaseProps> & {
    href?: undefined;
  };

type ButtonAsLink = BaseProps & {
  href: string;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
  "aria-label"?: string;
};

export type ButtonProps = ButtonAsButton | ButtonAsLink;

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-vintage-cherry text-paper-ivory border border-vintage-cherry hover:bg-[#7A182B] hover:border-[#7A182B]",
  secondary:
    "bg-transparent text-ink-black border border-ink-black hover:bg-ink-black hover:text-paper-ivory",
  "secondary-light":
    "bg-transparent text-paper-ivory border border-paper-ivory hover:bg-paper-ivory hover:text-ink-black",
  purchase:
    "bg-ink-black text-paper-ivory border border-ink-black hover:bg-[#363636] hover:border-[#363636]",
  "light-hero":
    "bg-paper-ivory text-ink-black border border-paper-ivory hover:bg-[#EAE3D2] hover:border-[#EAE3D2]",
};

const BASE_CLASSES =
  "group inline-flex items-center justify-center gap-2 rounded-[2px] min-h-[48px] px-[30px] font-sans font-medium text-[13px] tracking-[0.06em] uppercase transition-colors duration-200 cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vintage-cherry";

export function Button({
  variant = "primary",
  children,
  className = "",
  withArrow = false,
  ...props
}: ButtonProps) {
  const classes = `${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${className}`;
  const content = (
    <>
      <span>{children}</span>
      {withArrow && (
        <span
          aria-hidden="true"
          className="inline-block transition-transform duration-200 group-hover:translate-x-1"
        >
          &rsaquo;
        </span>
      )}
    </>
  );

  if ("href" in props && props.href !== undefined) {
    const { href, onClick, "aria-label": ariaLabel } = props;
    return (
      <motion.div
        className="inline-block"
        whileHover={{ y: -1 }}
        whileTap={{ scale: 0.985 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      >
        <Link href={href} onClick={onClick} aria-label={ariaLabel} className={classes}>
          {content}
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.button
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.985 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className={classes}
      {...(props as HTMLMotionProps<"button">)}
    >
      {content}
    </motion.button>
  );
}
