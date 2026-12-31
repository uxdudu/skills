// Exemplo de componente consumidor.
export function ReaderHeader() {
  return (
    <header>
      <IconButton icon="menu-01" label="Abrir menu" />
      <SearchField icon={<Icon name="search-01" size={20} />} />
      <IconButton icon="notification-01" label="Avisos" />
      <IconButton icon="settings-02" label="Configurações de leitura" />
    </header>
  );
}

export function ShelfItem() {
  return (
    <li>
      <Icon name="alert-02" size={16} />
      <IconButton icon="delete-02" />
      <Icon name="tick-02" size="18" />
      <IconButton icon="cancel-01" label="Fechar" />
      <Icon name="search-01" strokeWidth={2.5} />
    </li>
  );
}
