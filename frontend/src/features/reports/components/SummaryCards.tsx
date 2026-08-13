import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface SummaryCard {
  label: string
  value: string | number
  sub?: string
}

export function SummaryCards({ cards }: { cards: SummaryCard[] }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 print:hidden">
      {cards.map((card, i) => (
        <Card key={i}>
          <CardHeader className="pb-1">
            <CardTitle className="text-xs font-medium text-[hsl(var(--muted-foreground))]">{card.label}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xl font-semibold">{card.value}</p>
            {card.sub && <p className="text-xs text-[hsl(var(--muted-foreground))]">{card.sub}</p>}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
