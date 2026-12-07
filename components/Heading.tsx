import FramerWrapper from "./animation/FramerWrapper";

const Heading = ({ children }: { children: React.ReactNode }) => {
  // 全站页面主标题：统一字重与字距
  return (
    <FramerWrapper y={0} x={-100}>
      <h1 className="mt-10 text-3xl tracking-tight text-foreground sm:text-4xl">
        {children}
      </h1>
    </FramerWrapper>
  );
};

export default Heading;
