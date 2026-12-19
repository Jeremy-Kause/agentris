import Menu from './Menu'

function MenuItems({ items = [], quantities = {}, onAdd, onIncrease, onDecrease }) {
  if (items.length === 0) {
    return (
      <div className="flex h-full min-h-48 items-center justify-center rounded-2xl border border-dashed border-border bg-card/60 p-8 text-center">
        <p className="text-base text-muted-foreground">Menu tidak ditemukan.</p>
      </div>
    )
  }

  const hasAnyImage = items.some((item) => Boolean(item.image))

  return (
    <div className="max-h-[calc(100dvh-16rem)] overflow-y-auto overscroll-contain bg-transparent p-1 -m-1 pr-1.5 lg:h-full lg:max-h-none lg:pr-2">
      <div className="grid grid-cols-2 gap-3 pb-4 sm:grid-cols-3 sm:gap-4">
        {items.map((item) => (
          <Menu
            key={item.id}
            name={item.name}
            price={item.price}
            image={item.image}
            showImage={hasAnyImage}
            quantity={quantities[item.id]}
            onAdd={() => onAdd?.(item.id)}
            onIncrease={() => onIncrease?.(item.id)}
            onDecrease={() => onDecrease?.(item.id)}
          />
        ))}
      </div>
    </div>
  )
}

export default MenuItems
