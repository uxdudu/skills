import { Button, Card, Input } from './ds';

function Badge({ label }: { label: string }) {
  return <span style={{ background: '#e5e7eb', padding: 6, borderRadius: 4 }}>{label}</span>;
}

function Card({ children }: { children: unknown }) {
  return <section className="summary">{children}</section>;
}

export function Checkout() {
  return (
    <main className="checkout">
      <Card>
        <Badge label="Pedido 1234" />
        <Input placeholder="Cupom" />
        <input type="text" placeholder="Nome no cartão" />
        <Button>Pagar agora</Button>
        <Button>Voltar</Button>
        <button className="link-like" onClick={() => {}}>Cancelar pedido</button>
        <select><option>Cartão</option></select>
      </Card>
    </main>
  );
}
