
/**
 * 区块标题：左对齐、品牌色小标题 + 收敛的字号阶梯，全站统一
 */
export default function SectionTitle({ preTitle, title, subTitle }: {
  preTitle: string;
  title: string;
  subTitle: string;
}) {
  return (
    <div className="mb-8 flex flex-col gap-2 text-left text-foreground">
      {preTitle ? (
        <p className="font-code text-xs uppercase tracking-[0.18em] text-brand">{preTitle}</p>
      ) : null}
      <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h2>
      {subTitle ? (
        <p className="max-w-[60ch] text-sm leading-6 text-muted-foreground sm:text-base">{subTitle}</p>
      ) : null}
    </div>
  )
}
