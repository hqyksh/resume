import LocaleLink from '@/components/LocaleLink';

const NavLink = ({active, href, title }) => {
  return (
    <LocaleLink
      href={href}
      className={`block rounded-md px-3 py-2 text-sm font-medium transition-colors lg:px-4 ${
        active
          ? "text-brand"
          : "text-muted-foreground hover:text-foreground"
      }`}
    >
      {title}
    </LocaleLink>
  );
};

export default NavLink;
