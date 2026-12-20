export default function LayoutPublico({ children }: { children: React.ReactNode }) {
  return <div className="pt-seguro pb-seguro mx-auto min-h-dvh w-full max-w-md px-5">{children}</div>;
}
