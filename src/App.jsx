import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  BadgeEuro,
  Bell,
  CheckCircle2,
  ChefHat,
  Clock3,
  CreditCard,
  Eye,
  Grid3X3,
  Lock,
  LogOut,
  Minus,
  Plus,
  ReceiptText,
  ShieldCheck,
  Sparkles,
  Split,
  Store,
  UserRound,
  UsersRound,
  Utensils,
  X,
} from 'lucide-react'
import './App.css'

const staff = [
  {
    id: 'u-ana',
    name: 'Ana Rocha',
    role: 'Gerente',
    pin: '1945',
    permissions: ['orders:write', 'billing:write', 'menu:write', 'admin:read'],
  },
  {
    id: 'u-carlos',
    name: 'Carlos Mendes',
    role: 'Empregado',
    pin: '0420',
    permissions: ['orders:write', 'billing:read', 'billing:write'],
  },
  {
    id: 'u-sofia',
    name: 'Sofia Barros',
    role: 'Cozinha',
    pin: '7711',
    permissions: ['kitchen:write'],
  },
]

const tablesSeed = [
  { id: 1, status: 'free', guests: 0, total: 0, waiter: '-', openedAt: '-' },
  { id: 2, status: 'occupied', guests: 4, total: 124.5, waiter: 'Ana R.', openedAt: '19:02' },
  { id: 3, status: 'progress', guests: 2, total: 31, waiter: 'Carlos M.', openedAt: '19:15' },
  { id: 4, status: 'occupied', guests: 3, total: 170.97, waiter: 'Carlos M.', openedAt: '19:45' },
  { id: 5, status: 'payment', guests: 6, total: 310, waiter: 'Ana R.', openedAt: '18:55' },
  { id: 6, status: 'free', guests: 0, total: 0, waiter: '-', openedAt: '-' },
  { id: 7, status: 'occupied', guests: 2, total: 45, waiter: 'Joao P.', openedAt: '20:05' },
  { id: 8, status: 'progress', guests: 4, total: 68.4, waiter: 'Sofia B.', openedAt: '20:12' },
]

const menuItemsSeed = [
  { id: 'm-1', category: 'Entradas', name: 'Couvert Artesanal', detail: 'Pao, azeitonas, manteiga', price: 4.5 },
  { id: 'm-2', category: 'Entradas', name: 'Camarao ao Alho', detail: 'Malagueta suave', price: 9 },
  { id: 'm-3', category: 'Pratos', name: 'Bife Ribeye 300g', detail: 'Ponto medio', price: 28.5 },
  { id: 'm-4', category: 'Pratos', name: 'Robalo Grelhado', detail: 'Limao e espargos', price: 24 },
  { id: 'm-5', category: 'Pratos', name: 'Risotto de Cogumelos', detail: 'Parmesao e trufa', price: 18 },
  { id: 'm-6', category: 'Bebidas', name: 'Vinho Tinto da Casa', detail: 'Douro, garrafa', price: 22 },
  { id: 'm-7', category: 'Bebidas', name: 'Agua com Gas 75cl', detail: '', price: 3 },
]

const initialTableOrders = {
  4: {
    'm-1': 1,
    'm-2': 2,
    'm-3': 1,
    'm-4': 1,
    'm-5': 2,
    'm-6': 1,
    'm-7': 2,
  },
}

const kitchenSeed = [
  {
    id: 'k-12',
    table: 12,
    waiter: 'Carlos M.',
    status: 'Em preparacao',
    minutes: 12,
    priority: 'warning',
    items: ['2x Robalo grelhado', '1x Ribeye - medio rare'],
  },
  {
    id: 'k-05',
    table: 5,
    waiter: 'Ana R.',
    status: 'Pronto',
    minutes: 28,
    priority: 'danger',
    items: ['1x Risotto de trufa', '1x Salada Caesar', '2x Agua com gas'],
  },
  {
    id: 'k-08',
    table: 8,
    waiter: 'Joao D.',
    status: 'Novo',
    minutes: 2,
    priority: 'fresh',
    items: ['3x Burger classico', '1x Pizza margherita - extra basil'],
  },
]

const statusCopy = {
  free: { label: 'Livre', className: 'free' },
  occupied: { label: 'Ocupada', className: 'occupied' },
  progress: { label: 'A pedir', className: 'progress' },
  payment: { label: 'A pagar', className: 'payment' },
}

const navItems = [
  { id: 'tables', label: 'Mesas', icon: Grid3X3 },
  { id: 'kitchen', label: 'Cozinha', icon: ChefHat },
  { id: 'billing', label: 'Conta', icon: CreditCard },
  { id: 'security', label: 'Seguranca', icon: ShieldCheck },
]

const menuCategories = [
  { id: 'Entradas', label: 'Entrada' },
  { id: 'Pratos', label: 'Prato principal' },
  { id: 'Bebidas', label: 'Bebida' },
]

function formatCurrency(value) {
  return new Intl.NumberFormat('pt-PT', {
    style: 'currency',
    currency: 'EUR',
  }).format(value)
}

function normalizePin(value) {
  return value.replace(/\D/g, '').slice(0, 4)
}

function can(user, permission) {
  return Boolean(user?.permissions.includes(permission))
}

function orderItemsForTable(tableId, tableOrders) {
  const quantities = tableOrders[tableId] || {}
  return menuItemsSeed.map((item) => ({ ...item, qty: quantities[item.id] || 0 }))
}

function totalsForItems(items) {
  const visibleItems = items.filter((item) => item.qty > 0)
  const subtotal = visibleItems.reduce((sum, item) => sum + item.price * item.qty, 0)
  const tax = subtotal * 0.23
  return { subtotal, tax, total: subtotal + tax, visibleItems }
}

function App() {
  const [currentUser, setCurrentUser] = useState(null)
  const [pin, setPin] = useState('')
  const [authError, setAuthError] = useState('')
  const [activeView, setActiveView] = useState('tables')
  const [selectedTable, setSelectedTable] = useState(4)
  const [tables, setTables] = useState(tablesSeed)
  const [tableOrders, setTableOrders] = useState(initialTableOrders)
  const [kitchenOrders, setKitchenOrders] = useState(kitchenSeed)
  const [splitPeople, setSplitPeople] = useState(null)
  const [orderModalOpen, setOrderModalOpen] = useState(false)
  const [menuCategory, setMenuCategory] = useState('Entradas')
  const [auditEvents, setAuditEvents] = useState([
    'Sistema iniciado com politicas RBAC ativas',
    'Turno de jantar aberto as 18:30',
    'IVA configurado em 23%',
  ])
  const selectedTableData = tables.find((table) => table.id === selectedTable)
  const menuItems = orderItemsForTable(selectedTable, tableOrders)
  const { subtotal, tax, total, visibleItems: visibleOrderItems } = totalsForItems(menuItems)
  const lockedTableIds = new Set(
    tables
      .filter((table) => table.status !== 'free' || totalsForItems(orderItemsForTable(table.id, tableOrders)).total > 0)
      .map((table) => table.id),
  )
  const billingTables = tables.filter((table) => table.status === 'payment' || table.total > 0 || totalsForItems(orderItemsForTable(table.id, tableOrders)).total > 0)

  const categoryMenuItems = useMemo(
    () => menuItems.filter((item) => item.category === menuCategory),
    [menuItems, menuCategory],
  )

  function addAudit(message) {
    setAuditEvents((events) => [`${new Date().toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })} - ${message}`, ...events].slice(0, 8))
  }

  function handleLogin(event) {
    event.preventDefault()
    const user = staff.find((person) => person.pin === pin)
    if (!user) {
      setAuthError('PIN invalido. Use 1945, 0420 ou 7711 para testar perfis.')
      return
    }

    setCurrentUser(user)
    setAuthError('')
    addAudit(`${user.name} entrou como ${user.role}`)
  }

  function updateQty(itemId, direction) {
    if (!can(currentUser, 'orders:write')) {
      addAudit(`Acao bloqueada: ${currentUser.name} tentou alterar pedido sem permissao`)
      return
    }

    setTableOrders((orders) => {
      const tableOrder = orders[selectedTable] || {}
      const nextQty = Math.max(0, (tableOrder[itemId] || 0) + direction)
      const nextTableOrder = { ...tableOrder, [itemId]: nextQty }
      if (nextQty === 0) delete nextTableOrder[itemId]
      const nextTotal = totalsForItems(menuItemsSeed.map((item) => ({ ...item, qty: nextTableOrder[item.id] || 0 }))).total
      setTables((items) =>
        items.map((table) =>
          table.id === selectedTable && table.status !== 'free'
            ? { ...table, total: nextTotal }
            : table,
        ),
      )
      return { ...orders, [selectedTable]: nextTableOrder }
    })
    addAudit(`Pedido da mesa ${selectedTable} atualizado`)
  }

  function updateGuests(tableId, direction) {
    setTables((items) =>
      items.map((table) => {
        if (table.id !== tableId) return table
        const guests = Math.min(6, Math.max(0, table.guests + direction))
        const hasOpenOrder = totalsForItems(orderItemsForTable(tableId, tableOrders)).total > 0
        const hasKitchenOrder = kitchenOrders.some((order) => order.table === tableId)
        return {
          ...table,
          guests,
          status: guests > 0 && table.status === 'free' ? 'occupied' : guests === 0 && !hasOpenOrder && !hasKitchenOrder ? 'free' : table.status,
          openedAt: guests > 0 && table.openedAt === '-' ? new Date().toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' }) : table.openedAt,
          waiter: guests > 0 && table.waiter === '-' ? currentUser.name : table.waiter,
        }
      }),
    )
    setSelectedTable(tableId)
    addAudit(`Mesa ${tableId} atualizada para ${Math.min(6, Math.max(0, (tables.find((table) => table.id === tableId)?.guests || 0) + direction))} pessoas`)
  }

  function closeTable(tableId) {
    const table = tables.find((item) => item.id === tableId)
    if (!table || table.status === 'free') return

    setTables((items) =>
      items.map((item) =>
        item.id === tableId
          ? { ...item, status: 'free', guests: 0, total: 0, waiter: '-', openedAt: '-' }
          : item,
      ),
    )
    setTableOrders((orders) => ({ ...orders, [tableId]: {} }))
    setKitchenOrders((orders) => orders.filter((order) => order.table !== tableId))
    if (selectedTable === tableId) {
      setSelectedTable(tables.find((item) => item.id !== tableId && item.status !== 'free')?.id || 1)
      setOrderModalOpen(false)
      setSplitPeople(null)
    }
    addAudit(`Mesa ${tableId} fechada e libertada`)
  }

  function openTable(tableId) {
    if (!can(currentUser, 'orders:write')) {
      setSelectedTable(tableId)
      addAudit(`Acao bloqueada: ${currentUser.name} tentou abrir menu da mesa ${tableId}`)
      return
    }

    const table = tables.find((item) => item.id === tableId)
    const isExistingClient = lockedTableIds.has(tableId)
    setSelectedTable(tableId)
    setSplitPeople(null)
    if (table?.guests === 0) {
      setTables((items) =>
        items.map((item) =>
          item.id === tableId
            ? {
                ...item,
                guests: 1,
                status: 'occupied',
                openedAt: new Date().toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' }),
                waiter: currentUser.name,
              }
            : item,
        ),
      )
      addAudit(`Mesa ${tableId} aberta com 1 pessoa`)
    } else if (isExistingClient) {
      addAudit(`Mesa ${tableId} aberta para editar pedido existente`)
    }
    setOrderModalOpen(true)
  }

  function sendToKitchen() {
    if (!can(currentUser, 'orders:write')) {
      addAudit(`Acao bloqueada: ${currentUser.name} tentou enviar pedido`)
      return
    }

    const orderItems = visibleOrderItems.map((item) => `${item.qty}x ${item.name}`)
    if (orderItems.length === 0) return

    setTables((items) =>
      items.map((table) =>
        table.id === selectedTable
          ? { ...table, status: 'progress', total, guests: Math.min(6, Math.max(table.guests, 1)), waiter: currentUser.name, openedAt: table.openedAt === '-' ? new Date().toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' }) : table.openedAt }
          : table,
      ),
    )
    setKitchenOrders((orders) => [
      {
        id: `k-${selectedTable}-${Date.now()}`,
        table: selectedTable,
        waiter: currentUser.name,
        status: 'Novo',
        minutes: 0,
        priority: 'fresh',
        items: orderItems,
      },
      ...orders,
    ])
    setOrderModalOpen(false)
    addAudit(`Pedido da mesa ${selectedTable} enviado para cozinha`)
  }

  function closeBill() {
    if (!can(currentUser, 'billing:write')) {
      addAudit(`Acao bloqueada: ${currentUser.name} tentou fechar conta`)
      return
    }

    setTables((items) =>
      items.map((table) =>
        table.id === selectedTable
          ? { ...table, status: 'free', total: 0, guests: 0, waiter: '-', openedAt: '-' }
          : table,
      ),
    )
    setTableOrders((orders) => ({ ...orders, [selectedTable]: {} }))
    setKitchenOrders((orders) => orders.filter((order) => order.table !== selectedTable))
    setSelectedTable(billingTables.find((table) => table.id !== selectedTable)?.id || selectedTable)
    setSplitPeople(null)
    setOrderModalOpen(false)
    addAudit(`Conta da mesa ${selectedTable} fechada por ${currentUser.name}`)
  }

  function splitBill() {
    const payableTotal = total || selectedTableData?.total || 0
    if (payableTotal <= 0) {
      addAudit(`Divisao bloqueada: mesa ${selectedTable} sem itens na conta`)
      return
    }

    const guests = Math.max(1, selectedTableData?.guests || 1)
    if (guests <= 1) {
      addAudit(`Divisao bloqueada: mesa ${selectedTable} tem apenas 1 pessoa`)
      return
    }
    const nextSplit = splitPeople ? Math.min(guests, splitPeople + 1) : Math.min(2, guests)
    setSplitPeople(nextSplit >= guests && splitPeople === guests ? null : nextSplit)
    addAudit(`Conta da mesa ${selectedTable} dividida por ${nextSplit} pessoas`)
  }

  function advanceKitchenOrder(orderId) {
    if (!can(currentUser, 'kitchen:write') && !can(currentUser, 'admin:read')) {
      addAudit(`Acao bloqueada: ${currentUser.name} tentou alterar cozinha`)
      return
    }

    const order = kitchenOrders.find((item) => item.id === orderId)
    if (!order) return

    if (order.status === 'Pronto') {
      setKitchenOrders((orders) => orders.filter((item) => item.id !== orderId))
      setTables((items) =>
        items.map((table) => (table.id === order.table ? { ...table, status: 'payment' } : table)),
      )
      addAudit(`Pedido da mesa ${order.table} servido e removido da cozinha`)
      return
    }

    const nextStatus = order.status === 'Novo' ? 'Em preparacao' : 'Pronto'
    setKitchenOrders((orders) =>
      orders.map((item) =>
        item.id === orderId
          ? { ...item, status: nextStatus, priority: nextStatus === 'Pronto' ? 'fresh' : 'warning' }
          : item,
      ),
    )
    addAudit(`Pedido da mesa ${order.table} atualizado para ${nextStatus}`)
  }

  if (!currentUser) {
    return (
      <main className="login-shell">
        <section className="login-panel" aria-labelledby="login-title">
          <div className="brand-lockup">
            <div className="brand-mark">
              <Utensils size={28} />
            </div>
            <div>
              <p>Restaurante operacional</p>
              <h1 id="login-title">MesaFlow</h1>
            </div>
          </div>

          <form className="pin-card" onSubmit={handleLogin}>
            <div className="security-note">
              <ShieldCheck size={20} />
              <span>Entrada por perfil, permissoes e registo de auditoria.</span>
            </div>
            <label htmlFor="pin">PIN do funcionario</label>
            <input
              id="pin"
              inputMode="numeric"
              autoComplete="one-time-code"
              value={pin}
              onChange={(event) => setPin(normalizePin(event.target.value))}
              placeholder="0000"
              aria-describedby={authError ? 'auth-error' : undefined}
            />
            {authError && <p className="form-error" id="auth-error">{authError}</p>}
            <button type="submit">
              <Lock size={18} />
              Entrar no turno
            </button>
          </form>

          <div className="demo-pins" aria-label="PINS de demonstracao">
            <span>Demo</span>
            <button type="button" onClick={() => setPin('1945')}>Gerente</button>
            <button type="button" onClick={() => setPin('0420')}>Empregado</button>
            <button type="button" onClick={() => setPin('7711')}>Cozinha</button>
          </div>
        </section>
      </main>
    )
  }

  return (
    <div className="app-shell">
      <aside className="sidebar" aria-label="Navegacao principal">
        <div className="brand-row">
          <div className="brand-mark small">
            <Utensils size={22} />
          </div>
          <div>
            <strong>MesaFlow</strong>
            <span>Pedidos por mesa</span>
          </div>
        </div>

        <nav>
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <button
                type="button"
                key={item.id}
                className={activeView === item.id ? 'active' : ''}
                onClick={() => setActiveView(item.id)}
              >
                <Icon size={19} />
                {item.label}
              </button>
            )
          })}
        </nav>

        <div className="role-card">
          <ShieldCheck size={20} />
          <div>
            <strong>{currentUser.role}</strong>
            <span>{currentUser.name}</span>
          </div>
        </div>
      </aside>

      <main className="workspace">
        <header className="topbar">
          <div>
            <p>Turno de jantar</p>
            <h1>{viewTitle(activeView)}</h1>
          </div>
          <div className="topbar-actions">
            <button type="button" className="icon-button" aria-label="Alertas">
              <Bell size={19} />
              <span />
            </button>
            <button type="button" className="session-button" onClick={() => setCurrentUser(null)}>
              <LogOut size={18} />
              Sair
            </button>
          </div>
        </header>

        <section className={`content-grid ${activeView === 'billing' ? 'single-column' : ''}`}>
          <div className="primary-column">
            {activeView === 'tables' && (
              <>
                <KpiGrid tables={tables} total={total} />
                <TablesPanel tables={tables} selectedTable={selectedTable} lockedTableIds={lockedTableIds} onOpenTable={openTable} onGuestsChange={updateGuests} onCloseTable={closeTable} large />
              </>
            )}

            {activeView === 'orders' && (
              <KitchenPanel orders={kitchenOrders} onAdvance={advanceKitchenOrder} canWrite={can(currentUser, 'kitchen:write') || can(currentUser, 'admin:read')} />
            )}

            {activeView === 'kitchen' && (
              <KitchenPanel orders={kitchenOrders} onAdvance={advanceKitchenOrder} canWrite={can(currentUser, 'kitchen:write') || can(currentUser, 'admin:read')} compact={false} />
            )}

            {activeView === 'billing' && (
              <BillingWorkspace
                tables={billingTables}
                selectedTableId={selectedTable}
                tableOrders={tableOrders}
                onSelectTable={(tableId) => {
                  setSelectedTable(tableId)
                  setSplitPeople(null)
                }}
                selectedTable={selectedTableData}
                menuItems={menuItems}
                subtotal={subtotal}
                tax={tax}
                total={total}
                onCloseBill={closeBill}
                onSplitBill={splitBill}
                onEditBill={() => setOrderModalOpen(true)}
                canClose={can(currentUser, 'billing:write')}
                splitPeople={splitPeople}
              />
            )}

            {activeView === 'security' && (
              <SecurityPanel currentUser={currentUser} events={auditEvents} />
            )}
          </div>

          {activeView !== 'billing' && (
            <aside className="side-column">
              <BillPanel
                selectedTable={selectedTableData}
                menuItems={menuItems}
                subtotal={subtotal}
                tax={tax}
                total={total}
                onCloseBill={closeBill}
                onSplitBill={splitBill}
                onEditBill={() => setOrderModalOpen(true)}
                canClose={can(currentUser, 'billing:write')}
                splitPeople={splitPeople}
              />
              <KitchenPanel orders={kitchenOrders.slice(0, 2)} onAdvance={advanceKitchenOrder} canWrite={can(currentUser, 'kitchen:write') || can(currentUser, 'admin:read')} compact />
              <AuditTrail events={auditEvents} />
            </aside>
          )}
        </section>
      </main>

      <nav className="mobile-nav" aria-label="Navegacao mobile">
        {navItems.map((item) => {
          const Icon = item.icon
          return (
            <button
              type="button"
              key={item.id}
              className={activeView === item.id ? 'active' : ''}
              onClick={() => setActiveView(item.id)}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </button>
          )
        })}
      </nav>

      {orderModalOpen && (
        <OrderModal
          table={selectedTableData}
          items={categoryMenuItems}
          allItems={menuItems}
          category={menuCategory}
          setCategory={setMenuCategory}
          onClose={() => setOrderModalOpen(false)}
          onUpdateQty={updateQty}
          onSend={sendToKitchen}
          canWrite={can(currentUser, 'orders:write')}
          total={total}
        />
      )}
    </div>
  )
}

function viewTitle(view) {
  const titles = {
    tables: 'Mesas e pedidos',
    kitchen: 'Cozinha e bar',
    billing: 'Fechar conta',
    security: 'Seguranca do SaaS',
  }
  return titles[view] || 'MesaFlow'
}

function KpiGrid({ tables, total }) {
  const occupied = tables.filter((table) => table.status !== 'free').length
  const payment = tables.filter((table) => table.status === 'payment').length
  return (
    <section className="kpi-grid" aria-label="Indicadores do dia">
      <KpiCard icon={Store} label="Mesas ocupadas" value={`${occupied}/${tables.length}`} trend="+18% vs ontem" />
      <KpiCard icon={BadgeEuro} label="Mesa selecionada" value={formatCurrency(total)} trend="IVA incluido" />
      <KpiCard icon={Clock3} label="Tempo medio" value="14 min" trend="preparacao" />
      <KpiCard icon={AlertTriangle} label="A pagar" value={payment} trend="precisa atencao" danger={payment > 0} />
    </section>
  )
}

function KpiCard({ icon: Icon, label, value, trend, danger }) {
  return (
    <article className={`kpi-card ${danger ? 'danger' : ''}`}>
      <Icon size={21} />
      <span>{label}</span>
      <strong>{value}</strong>
      <p>{trend}</p>
    </article>
  )
}

function TablesPanel({ tables, selectedTable, lockedTableIds, onOpenTable, onGuestsChange, onCloseTable, large }) {
  return (
    <section className={`panel tables-panel ${large ? 'large' : ''}`}>
      <div className="panel-heading">
        <div>
          <p>Estado da sala</p>
          <h2>Mapa de Mesas</h2>
        </div>
        <div className="legend">
          <span className="dot free" /> Livre
          <span className="dot occupied" /> Ocupada
          <span className="dot progress" /> A pedir
          <span className="dot payment" /> A pagar
        </div>
      </div>

      <div className="table-grid">
        {tables.map((table) => {
          const status = statusCopy[table.status]
          const isLocked = lockedTableIds.has(table.id)
          return (
            <article
              key={table.id}
              className={`table-card ${status.className} ${selectedTable === table.id ? 'selected' : ''}`}
            >
              <span className="status-rail" />
              <button
                type="button"
                className="table-select"
                onClick={() => onOpenTable(table.id)}
                aria-label={`${isLocked ? 'Editar mesa' : 'Abrir mesa'} ${table.id}`}
              >
                <div className="table-top">
                  <strong>{table.id}</strong>
                  {table.status === 'free' ? <Utensils size={22} /> : <UsersRound size={22} />}
                </div>
                <div className="table-status-row">
                  <span className={`status-pill ${status.className}`}>{status.label}</span>
                  {isLocked && <span className="lock-pill"><Lock size={12} /> Em uso</span>}
                </div>
                <div className="table-meta">
                  <span>{table.guests || 0} pessoas</span>
                  <strong>{formatCurrency(table.total)}</strong>
                </div>
              </button>
              <div className="guest-control" aria-label={`Pessoas na mesa ${table.id}`}>
                <button type="button" onClick={() => onGuestsChange(table.id, -1)} disabled={table.guests <= 0} aria-label={`Remover pessoa da mesa ${table.id}`}>
                  <Minus size={15} />
                </button>
                <output>{table.guests}</output>
                <button type="button" onClick={() => onGuestsChange(table.id, 1)} disabled={table.guests >= 6} aria-label={`Adicionar pessoa a mesa ${table.id}`}>
                  <Plus size={15} />
                </button>
              </div>
              {isLocked && (
                <button type="button" className="close-table-button" onClick={() => onCloseTable(table.id)}>
                  Fechar mesa
                </button>
              )}
            </article>
          )
        })}
      </div>
    </section>
  )
}

function OrderModal({ table, items, allItems, category, setCategory, onClose, onUpdateQty, onSend, canWrite, total }) {
  const itemCount = allItems.reduce((sum, item) => sum + item.qty, 0)

  return (
    <div className="modal-backdrop" role="presentation">
      <section className="order-modal" role="dialog" aria-modal="true" aria-labelledby="order-modal-title">
        <div className="modal-heading">
          <div>
            <p>Mesa aberta</p>
            <h2 id="order-modal-title">Mesa {String(table?.id || 0).padStart(2, '0')}</h2>
            <span>{table?.guests || 0} pessoas - {table?.waiter}</span>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Fechar menu da mesa">
            <X size={20} />
          </button>
        </div>

        {!canWrite && (
          <div className="permission-banner">
            <Lock size={18} />
            O teu perfil pode consultar, mas nao pode alterar pedidos.
          </div>
        )}

        <div className="category-tabs" aria-label="Categorias do menu">
          {menuCategories.map((item) => (
            <button
              type="button"
              key={item.id}
              className={category === item.id ? 'active' : ''}
              onClick={() => setCategory(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="menu-grid modal-menu-grid">
          {items.map((item) => (
            <article className={`menu-card ${item.qty > 0 ? 'selected' : ''}`} key={item.id}>
              <span>{item.category}</span>
              <h3>{item.name}</h3>
              <p>{item.detail || 'Sem modificadores'}</p>
              <strong>{formatCurrency(item.price)}</strong>
              <div className="stepper">
                <button type="button" onClick={() => onUpdateQty(item.id, -1)} disabled={!canWrite || item.qty === 0} aria-label={`Remover ${item.name}`}>
                  <Minus size={17} />
                </button>
                <output>{item.qty}</output>
                <button type="button" onClick={() => onUpdateQty(item.id, 1)} disabled={!canWrite} aria-label={`Adicionar ${item.name}`}>
                  <Plus size={17} />
                </button>
              </div>
            </article>
          ))}
        </div>

        <div className="send-order-bar modal-send-bar">
          <div>
            <span>Pedido da mesa</span>
            <strong>{itemCount} itens - {formatCurrency(total)}</strong>
          </div>
          <button type="button" onClick={onSend} disabled={!canWrite || itemCount === 0}>
            <ChefHat size={18} />
            Enviar para cozinha
          </button>
        </div>
      </section>
    </div>
  )
}

function kitchenActionLabel(status) {
  if (status === 'Novo') return 'Aceitar pedido'
  if (status === 'Em preparacao') return 'Marcar pronto'
  return 'Servido'
}

function KitchenPanel({ orders, onAdvance, canWrite, compact = false }) {
  return (
    <section className={`panel kitchen-panel ${compact ? 'compact' : ''}`}>
      <div className="panel-heading">
        <div>
          <p>Kitchen display</p>
          <h2>Pedidos Ativos</h2>
        </div>
        <ChefHat size={22} />
      </div>

      <div className="order-stack">
        {orders.length === 0 && (
          <div className="empty-state">
            <CheckCircle2 size={22} />
            <strong>Nenhum pedido ativo</strong>
            <span>A cozinha esta limpa neste momento.</span>
          </div>
        )}
        {orders.map((order) => (
          <article className={`order-card ${order.priority}`} key={order.id}>
            <div className="order-title">
              <div>
                <strong>Mesa {String(order.table).padStart(2, '0')}</strong>
                <span>Empregado: {order.waiter}</span>
              </div>
              <span className="timer">
                <Clock3 size={15} />
                {order.minutes} min
              </span>
            </div>
            <span className="status-pill muted">{order.status}</span>
            <ul>
              {order.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <button type="button" onClick={() => onAdvance(order.id)} disabled={!canWrite}>
              <CheckCircle2 size={17} />
              {kitchenActionLabel(order.status)}
            </button>
          </article>
        ))}
      </div>
    </section>
  )
}

function BillingWorkspace({
  tables,
  selectedTableId,
  tableOrders,
  onSelectTable,
  selectedTable,
  menuItems,
  subtotal,
  tax,
  total,
  onCloseBill,
  onSplitBill,
  onEditBill,
  canClose,
  splitPeople,
}) {
  return (
    <section className="billing-workspace">
      <div className="panel billing-list-panel">
        <div className="panel-heading">
          <div>
            <p>Contas em aberto</p>
            <h2>Mesas a pagar</h2>
          </div>
          <CreditCard size={22} />
        </div>

        <div className="billing-table-list">
          {tables.length === 0 && (
            <div className="empty-state">
              <CheckCircle2 size={22} />
              <strong>Nenhuma conta pendente</strong>
              <span>As mesas pagas desaparecem daqui.</span>
            </div>
          )}
          {tables.map((table) => {
            const tableItems = orderItemsForTable(table.id, tableOrders)
            const tableTotal = totalsForItems(tableItems).total || table.total
            return (
              <button
                type="button"
                key={table.id}
                className={`billing-table-row ${selectedTableId === table.id ? 'active' : ''}`}
                onClick={() => onSelectTable(table.id)}
              >
                <span>Mesa {String(table.id).padStart(2, '0')}</span>
                <strong>{formatCurrency(tableTotal)}</strong>
                <small>{table.guests} pessoas - {statusCopy[table.status]?.label}</small>
              </button>
            )
          })}
        </div>
      </div>

      <BillPanel
        selectedTable={selectedTable}
        menuItems={menuItems}
        subtotal={subtotal}
        tax={tax}
        total={total}
        onCloseBill={onCloseBill}
        onSplitBill={onSplitBill}
        onEditBill={onEditBill}
        canClose={canClose}
        splitPeople={splitPeople}
        full
      />
    </section>
  )
}

function BillPanel({ selectedTable, menuItems, subtotal, tax, total, onCloseBill, onSplitBill, onEditBill, canClose, splitPeople, full = false }) {
  const visibleItems = menuItems.filter((item) => item.qty > 0)
  const effectiveTotal = total || selectedTable?.total || 0
  const effectiveSubtotal = subtotal || (effectiveTotal > 0 ? effectiveTotal / 1.23 : 0)
  const effectiveTax = tax || Math.max(0, effectiveTotal - effectiveSubtotal)
  return (
    <section className={`panel bill-panel ${full ? 'full' : ''}`}>
      <div className="panel-heading">
        <div>
          <p>Resumo da mesa</p>
          <h2>Mesa {String(selectedTable?.id || 0).padStart(2, '0')}</h2>
        </div>
        <ReceiptText size={22} />
      </div>

      <div className="bill-meta">
        <span><UserRound size={16} /> {selectedTable?.waiter}</span>
        <span><UsersRound size={16} /> {selectedTable?.guests} pessoas</span>
        <span><Clock3 size={16} /> {selectedTable?.openedAt}</span>
      </div>

      <div className="bill-lines">
        {visibleItems.length === 0 && (
          <div className="bill-empty">{effectiveTotal > 0 ? 'Conta importada do turno.' : 'Sem itens nesta mesa.'}</div>
        )}
        {visibleItems.map((item) => (
          <div className="bill-line" key={item.id}>
            <span>{item.qty}x</span>
            <div>
              <strong>{item.name}</strong>
              {item.detail && <p>{item.detail}</p>}
            </div>
            <strong>{formatCurrency(item.price * item.qty)}</strong>
          </div>
        ))}
      </div>

      <div className="totals">
        <span>Subtotal <strong>{formatCurrency(effectiveSubtotal)}</strong></span>
        <span>IVA (23%) <strong>{formatCurrency(effectiveTax)}</strong></span>
        {splitPeople && (
          <span className="split-total">Dividido por {splitPeople} <strong>{formatCurrency(effectiveTotal / splitPeople)}</strong></span>
        )}
        <span className="grand-total">Total <strong>{formatCurrency(effectiveTotal)}</strong></span>
      </div>

      <div className="bill-actions">
        <button type="button" className="secondary" onClick={onEditBill} disabled={!selectedTable || selectedTable.status === 'free'}>
          <ReceiptText size={17} />
          Editar conta
        </button>
        <button type="button" className="secondary" onClick={onSplitBill} disabled={effectiveTotal <= 0 || (selectedTable?.guests || 0) <= 1}>
          <Split size={17} />
          {splitPeople ? `Dividido ${splitPeople}x` : 'Dividir'}
        </button>
        <button type="button" onClick={onCloseBill} disabled={!canClose || effectiveTotal <= 0}>
          <CreditCard size={17} />
          Fechar conta
        </button>
      </div>
    </section>
  )
}

function SecurityPanel({ currentUser, events }) {
  return (
    <section className="panel security-panel">
      <div className="panel-heading">
        <div>
          <p>Controlo de risco</p>
          <h2>Seguranca implementada no prototipo</h2>
        </div>
        <ShieldCheck size={24} />
      </div>

      <div className="security-grid">
        <SecurityItem title="RBAC por funcao" text={`Perfil ativo: ${currentUser.role}. Acoes sensiveis exigem permissoes.`} />
        <SecurityItem title="Validacao de entrada" text="PIN aceita apenas numeros e campos de pesquisa sao tratados como texto." />
        <SecurityItem title="Auditoria operacional" text="Login, bloqueios de permissao, envio de pedidos e fecho de conta ficam registados." />
        <SecurityItem title="Base para SaaS multi-tenant" text="Modelo preparado para separar restaurante, utilizador, funcao, mesa e fatura." />
      </div>

      <AuditTrail events={events} />
    </section>
  )
}

function SecurityItem({ title, text }) {
  return (
    <article className="security-item">
      <Sparkles size={18} />
      <strong>{title}</strong>
      <p>{text}</p>
    </article>
  )
}

function AuditTrail({ events }) {
  return (
    <section className="audit-trail" aria-label="Auditoria recente">
      <div className="audit-heading">
        <Eye size={18} />
        <strong>Auditoria recente</strong>
      </div>
      <ul>
        {events.map((event, index) => (
          <li key={`${event}-${index}`}>{event}</li>
        ))}
      </ul>
    </section>
  )
}

export default App
