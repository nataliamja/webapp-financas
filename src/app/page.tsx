const cards = [
  { titulo: "Saldo do mês", valor: "R$ 0,00" },
  { titulo: "Receitas", valor: "R$ 0,00" },
  { titulo: "Despesas", valor: "R$ 0,00" },
];

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Finanças da Casa</h1>
      <p className="mt-2 text-zinc-600 dark:text-zinc-400">
        Ambiente de desenvolvimento pronto. Edite <code>src/app/page.tsx</code> para começar.
      </p>

      <section className="mt-10 grid gap-4 sm:grid-cols-3">
        {cards.map((card) => (
          <div
            key={card.titulo}
            className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
          >
            <p className="text-sm text-zinc-500">{card.titulo}</p>
            <p className="mt-1 text-2xl font-semibold">{card.valor}</p>
          </div>
        ))}
      </section>
    </main>
  );
}
