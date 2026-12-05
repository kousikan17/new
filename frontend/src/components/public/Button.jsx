import { Link } from "react-router-dom";

const variants = {
  primary: "btn-primary",
  pink: "btn btn-pink",
  purple: "btn btn-purple",
  gold: "btn-gold",
  outline: "btn-outline",
  "outline-light": "btn-outline-light",
};

export default function Button({ to, href, variant = "primary", children, className = "", ...props }) {
  const classes = `${variants[variant] || variants.primary} ${className}`.trim();

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  }
  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {children}
      </a>
    );
  }
  return (
    <button className={classes} {...props}>
      {children}
    </button>
  );
}
