import React, { useState, useEffect } from 'react';
import { Search, Send, Check, X, DollarSign, Clock, Star, Menu, LogOut, Plus, Filter, MessageSquare, FileText, CreditCard, Users, TrendingUp } from 'lucide-react';

// Mock de dados iniciais
const initialData = {
  users: [
    { id: 1, name: 'João Silva', email: 'joao@empresa.com', role: 'client', password: '123' },
    { id: 2, name: 'Maria Santos', email: 'maria@consultoria.com', role: 'consultant', password: '123', area: 'Marketing Digital', hourlyRate: 150, city: 'São Paulo', rating: 4.8, bio: 'Especialista em growth marketing com 10 anos de experiência' },
    { id: 3, name: 'Pedro Costa', email: 'pedro@consultoria.com', role: 'consultant', password: '123', area: 'Desenvolvimento', hourlyRate: 200, city: 'Rio de Janeiro', rating: 4.9, bio: 'Full-stack developer especializado em React e Node.js' },
    { id: 4, name: 'Admin', email: 'admin@matchpro.com', role: 'admin', password: 'admin' }
  ],
  projects: [
    { id: 1, clientId: 1, title: 'Desenvolvimento de Site Institucional', description: 'Precisamos de um site moderno e responsivo', area: 'Desenvolvimento', budget: 10000, status: 'open', createdAt: '2025-10-10' }
  ],
  proposals: [],
  contracts: [],
  messages: [],
  payments: [],
  timesheets: [],
  reviews: []
};

const MatchProApp = () => {
  const [currentUser, setCurrentUser] = useState(null);
  const [currentPage, setCurrentPage] = useState('login');
  const [data, setData] = useState(initialData);
  const [selectedItem, setSelectedItem] = useState(null);
  const [filters, setFilters] = useState({ area: '', city: '', maxRate: '' });
  const [formData, setFormData] = useState({});

  // Função para calcular comissão e parcelas
  const calculatePayments = (totalAmount) => {
    const firstPayment = totalAmount * 0.30;
    const secondPayment = totalAmount * 0.30;
    const finalPayment = totalAmount * 0.40;
    const platformFee = totalAmount * 0.10;
    const consultantTotal = totalAmount - platformFee;
    
    return {
      total: totalAmount,
      firstPayment,
      secondPayment,
      finalPayment,
      platformFee,
      consultantTotal,
      firstPaymentToConsultant: firstPayment * 0.9,
      secondPaymentToConsultant: secondPayment * 0.9,
      finalPaymentToConsultant: finalPayment * 0.9
    };
  };

  // Login
  const handleLogin = (email, password) => {
    const user = data.users.find(u => u.email === email && u.password === password);
    if (user) {
      setCurrentUser(user);
      setCurrentPage(user.role === 'client' ? 'clientDashboard' : user.role === 'consultant' ? 'consultantDashboard' : 'adminPanel');
    } else {
      alert('Credenciais inválidas!');
    }
  };

  // Cadastro
  const handleRegister = (userData) => {
    const newUser = {
      id: data.users.length + 1,
      ...userData,
      rating: 0
    };
    setData({ ...data, users: [...data.users, newUser] });
    alert('Cadastro realizado com sucesso!');
    setCurrentPage('login');
  };

  // Criar projeto
  const createProject = (projectData) => {
    const newProject = {
      id: data.projects.length + 1,
      clientId: currentUser.id,
      ...projectData,
      status: 'open',
      createdAt: new Date().toISOString().split('T')[0]
    };
    setData({ ...data, projects: [...data.projects, newProject] });
    alert('Demanda publicada com sucesso!');
    setCurrentPage('clientDashboard');
  };

  // Enviar proposta
  const submitProposal = (projectId, proposalData) => {
    const newProposal = {
      id: data.proposals.length + 1,
      projectId,
      consultantId: currentUser.id,
      consultantName: currentUser.name,
      ...proposalData,
      status: 'pending',
      createdAt: new Date().toISOString()
    };
    setData({ ...data, proposals: [...data.proposals, newProposal] });
    alert('Proposta enviada com sucesso!');
    setCurrentPage('consultantDashboard');
  };

  // Aceitar proposta e criar contrato
  const acceptProposal = (proposalId) => {
    const proposal = data.proposals.find(p => p.id === proposalId);
    const project = data.projects.find(p => p.id === proposal.projectId);
    
    const payments = calculatePayments(proposal.amount);
    
    const newContract = {
      id: data.contracts.length + 1,
      projectId: proposal.projectId,
      proposalId: proposalId,
      clientId: currentUser.id,
      consultantId: proposal.consultantId,
      amount: proposal.amount,
      ...payments,
      status: 'active',
      stage: 'first_payment',
      createdAt: new Date().toISOString()
    };

    const firstPayment = {
      id: data.payments.length + 1,
      contractId: newContract.id,
      amount: payments.firstPayment,
      type: 'first',
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    setData({
      ...data,
      proposals: data.proposals.map(p => p.id === proposalId ? { ...p, status: 'accepted' } : p),
      projects: data.projects.map(p => p.id === proposal.projectId ? { ...p, status: 'in_progress' } : p),
      contracts: [...data.contracts, newContract],
      payments: [...data.payments, firstPayment]
    });

    alert('Proposta aceita! Contrato criado e pagamento inicial (30%) solicitado.');
    setCurrentPage('clientDashboard');
  };

  // Processar pagamento
  const processPayment = (paymentId) => {
    const payment = data.payments.find(p => p.id === paymentId);
    const contract = data.contracts.find(c => c.id === payment.contractId);
    
    let updatedContract = { ...contract };
    let newPayment = null;

    if (payment.type === 'first') {
      updatedContract.stage = 'development';
      alert(`Pagamento inicial de R$ ${payment.amount.toFixed(2)} processado com sucesso! (10% de comissão retida)`);
    } else if (payment.type === 'second') {
      updatedContract.stage = 'final';
      alert(`Pagamento intermediário de R$ ${payment.amount.toFixed(2)} processado com sucesso!`);
    } else if (payment.type === 'final') {
      updatedContract.stage = 'completed';
      updatedContract.status = 'completed';
      alert(`Pagamento final de R$ ${payment.amount.toFixed(2)} processado com sucesso! Contrato concluído.`);
    }

    setData({
      ...data,
      payments: data.payments.map(p => p.id === paymentId ? { ...p, status: 'completed' } : p),
      contracts: data.contracts.map(c => c.id === contract.id ? updatedContract : c)
    });
  };

  // Marcar como entregue (trigger pagamento intermediário)
  const markAsDelivered = (contractId) => {
    const contract = data.contracts.find(c => c.id === contractId);
    
    const secondPayment = {
      id: data.payments.length + 1,
      contractId: contractId,
      amount: contract.secondPayment,
      type: 'second',
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    setData({
      ...data,
      payments: [...data.payments, secondPayment]
    });

    alert('Marcado como entregue! Pagamento intermediário (30%) solicitado.');
  };

  // Marcar como completo (trigger pagamento final)
  const markAsCompleted = (contractId) => {
    const contract = data.contracts.find(c => c.id === contractId);
    
    const finalPayment = {
      id: data.payments.length + 1,
      contractId: contractId,
      amount: contract.finalPayment,
      type: 'final',
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    setData({
      ...data,
      payments: [...data.payments, finalPayment]
    });

    alert('Marcado como completo! Pagamento final (40%) solicitado.');
  };

  // Enviar mensagem
  const sendMessage = (recipientId, contractId, text) => {
    const newMessage = {
      id: data.messages.length + 1,
      senderId: currentUser.id,
      recipientId,
      contractId,
      text,
      createdAt: new Date().toISOString()
    };
    setData({ ...data, messages: [...data.messages, newMessage] });
  };

  // Adicionar timesheet
  const addTimesheet = (contractId, hours, description, date) => {
    const newTimesheet = {
      id: data.timesheets.length + 1,
      contractId,
      consultantId: currentUser.id,
      hours,
      description,
      date,
      status: 'pending'
    };
    setData({ ...data, timesheets: [...data.timesheets, newTimesheet] });
    alert('Horas registradas com sucesso!');
  };

  // Aprovar timesheet
  const approveTimesheet = (timesheetId) => {
    setData({
      ...data,
      timesheets: data.timesheets.map(t => t.id === timesheetId ? { ...t, status: 'approved' } : t)
    });
    alert('Horas aprovadas!');
  };

  // Adicionar avaliação
  const addReview = (contractId, rating, comment) => {
    const contract = data.contracts.find(c => c.id === contractId);
    const reviewedUserId = currentUser.role === 'client' ? contract.consultantId : contract.clientId;
    
    const newReview = {
      id: data.reviews.length + 1,
      contractId,
      reviewerId: currentUser.id,
      reviewedUserId,
      rating,
      comment,
      createdAt: new Date().toISOString()
    };
    
    setData({ ...data, reviews: [...data.reviews, newReview] });
    alert('Avaliação enviada com sucesso!');
    setCurrentPage(currentUser.role === 'client' ? 'clientDashboard' : 'consultantDashboard');
  };

  // Componentes de Tela

  // 1. Login/Cadastro
  const LoginPage = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [registerData, setRegisterData] = useState({ role: 'client' });

    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-xl p-8 w-full max-w-md">
          <div className="text-center mb-6">
            <h1 className="text-3xl font-bold text-indigo-600">MatchPro</h1>
            <p className="text-gray-600">Conectando empresas e consultores</p>
          </div>

          {isLogin ? (
            <div>
              <h2 className="text-2xl font-semibold mb-4">Login</h2>
              <input
                type="email"
                placeholder="Email"
                className="w-full p-3 border rounded mb-3"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <input
                type="password"
                placeholder="Senha"
                className="w-full p-3 border rounded mb-4"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                onClick={() => handleLogin(email, password)}
                className="w-full bg-indigo-600 text-white p-3 rounded font-semibold hover:bg-indigo-700"
              >
                Entrar
              </button>
              <p className="text-center mt-4 text-sm">
                Não tem conta?{' '}
                <button onClick={() => setIsLogin(false)} className="text-indigo-600 font-semibold">
                  Cadastre-se
                </button>
              </p>
              <div className="mt-4 p-3 bg-gray-100 rounded text-xs">
                <p className="font-semibold mb-1">Demo - Use:</p>
                <p>Cliente: joao@empresa.com / 123</p>
                <p>Consultor: maria@consultoria.com / 123</p>
                <p>Admin: admin@matchpro.com / admin</p>
              </div>
            </div>
          ) : (
            <div>
              <h2 className="text-2xl font-semibold mb-4">Cadastro</h2>
              <select
                className="w-full p-3 border rounded mb-3"
                onChange={(e) => setRegisterData({ ...registerData, role: e.target.value })}
              >
                <option value="client">Sou Cliente (Empresa)</option>
                <option value="consultant">Sou Consultor</option>
              </select>
              <input
                type="text"
                placeholder="Nome completo"
                className="w-full p-3 border rounded mb-3"
                onChange={(e) => setRegisterData({ ...registerData, name: e.target.value })}
              />
              <input
                type="email"
                placeholder="Email"
                className="w-full p-3 border rounded mb-3"
                onChange={(e) => setRegisterData({ ...registerData, email: e.target.value })}
              />
              <input
                type="password"
                placeholder="Senha"
                className="w-full p-3 border rounded mb-3"
                onChange={(e) => setRegisterData({ ...registerData, password: e.target.value })}
              />
              
              {registerData.role === 'consultant' && (
                <>
                  <input
                    type="text"
                    placeholder="Área de atuação"
                    className="w-full p-3 border rounded mb-3"
                    onChange={(e) => setRegisterData({ ...registerData, area: e.target.value })}
                  />
                  <input
                    type="number"
                    placeholder="Taxa por hora (R$)"
                    className="w-full p-3 border rounded mb-3"
                    onChange={(e) => setRegisterData({ ...registerData, hourlyRate: parseFloat(e.target.value) })}
                  />
                  <input
                    type="text"
                    placeholder="Cidade"
                    className="w-full p-3 border rounded mb-3"
                    onChange={(e) => setRegisterData({ ...registerData, city: e.target.value })}
                  />
                  <textarea
                    placeholder="Bio profissional"
                    className="w-full p-3 border rounded mb-3"
                    onChange={(e) => setRegisterData({ ...registerData, bio: e.target.value })}
                  />
                </>
              )}
              
              <button
                onClick={() => handleRegister(registerData)}
                className="w-full bg-indigo-600 text-white p-3 rounded font-semibold hover:bg-indigo-700"
              >
                Cadastrar
              </button>
              <p className="text-center mt-4 text-sm">
                Já tem conta?{' '}
                <button onClick={() => setIsLogin(true)} className="text-indigo-600 font-semibold">
                  Faça login
                </button>
              </p>
            </div>
          )}
        </div>
      </div>
    );
  };

  // 2. Dashboard Cliente
  const ClientDashboard = () => {
    const myProjects = data.projects.filter(p => p.clientId === currentUser.id);
    const myContracts = data.contracts.filter(c => c.clientId === currentUser.id);
    const pendingPayments = data.payments.filter(p => {
      const contract = data.contracts.find(c => c.id === p.contractId);
      return contract && contract.clientId === currentUser.id && p.status === 'pending';
    });

    return (
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-white shadow-sm p-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-indigo-600">MatchPro - Cliente</h1>
          <div className="flex gap-4">
            <button onClick={() => setCurrentPage('catalog')} className="text-indigo-600 hover:text-indigo-800">
              Buscar Consultores
            </button>
            <button onClick={() => setCurrentPage('newProject')} className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 flex items-center gap-2">
              <Plus size={20} /> Nova Demanda
            </button>
            <button onClick={() => { setCurrentUser(null); setCurrentPage('login'); }} className="text-red-600 hover:text-red-800">
              <LogOut size={20} />
            </button>
          </div>
        </nav>

        <div className="p-6">
          <div className="grid grid-cols-3 gap-6 mb-6">
            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600">Demandas Ativas</p>
                  <p className="text-3xl font-bold text-indigo-600">{myProjects.filter(p => p.status !== 'completed').length}</p>
                </div>
                <FileText className="text-indigo-600" size={40} />
              </div>
            </div>
            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600">Contratos</p>
                  <p className="text-3xl font-bold text-green-600">{myContracts.length}</p>
                </div>
                <Check className="text-green-600" size={40} />
              </div>
            </div>
            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600">Pagamentos Pendentes</p>
                  <p className="text-3xl font-bold text-orange-600">{pendingPayments.length}</p>
                </div>
                <DollarSign className="text-orange-600" size={40} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">Minhas Demandas</h2>
            {myProjects.map(project => {
              const proposals = data.proposals.filter(p => p.projectId === project.id);
              return (
                <div key={project.id} className="border-b pb-4 mb-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-lg">{project.title}</h3>
                      <p className="text-gray-600">{project.description}</p>
                      <p className="text-sm text-gray-500 mt-2">Área: {project.area} | Orçamento: R$ {project.budget}</p>
                    </div>
                    <span className={`px-3 py-1 rounded text-sm ${
                      project.status === 'open' ? 'bg-blue-100 text-blue-800' :
                      project.status === 'in_progress' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {project.status === 'open' ? 'Aberta' : project.status === 'in_progress' ? 'Em Andamento' : 'Concluída'}
                    </span>
                  </div>
                  {proposals.length > 0 && (
                    <div className="mt-3">
                      <p className="text-sm font-semibold">{proposals.length} proposta(s) recebida(s)</p>
                      <button
                        onClick={() => { setSelectedItem(project); setCurrentPage('proposals'); }}
                        className="text-indigo-600 hover:text-indigo-800 text-sm mt-1"
                      >
                        Ver propostas →
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {pendingPayments.length > 0 && (
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <CreditCard /> Pagamentos Pendentes
              </h2>
              {pendingPayments.map(payment => {
                const contract = data.contracts.find(c => c.id === payment.contractId);
                const project = data.projects.find(p => p.id === contract.projectId);
                return (
                  <div key={payment.id} className="border-b pb-4 mb-4">
                    <p className="font-semibold">{project.title}</p>
                    <p className="text-sm text-gray-600">
                      {payment.type === 'first' ? 'Pagamento Inicial (30%)' :
                       payment.type === 'second' ? 'Pagamento Intermediário (30%)' :
                       'Pagamento Final (40%)'}
                    </p>
                    <p className="text-lg font-bold text-green-600">R$ {payment.amount.toFixed(2)}</p>
                    <button
                      onClick={() => processPayment(payment.id)}
                      className="mt-2 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                    >
                      Pagar via Stripe/Mercado Pago
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  };

  // 3. Dashboard Consultor
  const ConsultantDashboard = () => {
    const myProposals = data.proposals.filter(p => p.consultantId === currentUser.id);
    const myContracts = data.contracts.filter(c => c.consultantId === currentUser.id);
    const activeContracts = myContracts.filter(c => c.status === 'active');

    return (
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-white shadow-sm p-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-indigo-600">MatchPro - Consultor</h1>
          <div className="flex gap-4">
            <button onClick={() => setCurrentPage('projectList')} className="text-indigo-600 hover:text-indigo-800">
              Ver Demandas
            </button>
            <button onClick={() => setCurrentPage('timesheet')} className="text-indigo-600 hover:text-indigo-800 flex items-center gap-2">
              <Clock size={20} /> Timesheet
            </button>
            <button onClick={() => { setCurrentUser(null); setCurrentPage('login'); }} className="text-red-600 hover:text-red-800">
              <LogOut size={20} />
            </button>
          </div>
        </nav>

        <div className="p-6">
          <div className="grid grid-cols-3 gap-6 mb-6">
            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600">Propostas Enviadas</p>
                  <p className="text-3xl font-bold text-indigo-600">{myProposals.length}</p>
                </div>
                <Send className="text-indigo-600" size={40} />
              </div>
            </div>
            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600">Contratos Ativos</p>
                  <p className="text-3xl font-bold text-green-600">{activeContracts.length}</p>
                </div>
                <FileText className="text-green-600" size={40} />
              </div>
            </div>
            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600">Avaliação Média</p>
                  <p className="text-3xl font-bold text-yellow-600">{currentUser.rating || 0} ⭐</p>
                </div>
                <Star className="text-yellow-600" size={40} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">Minhas Propostas</h2>
            {myProposals.map(proposal => {
              const project = data.projects.find(p => p.id === proposal.projectId);
              return (
                <div key={proposal.id} className="border-b pb-4 mb-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold">{project.title}</h3>
                      <p className="text-sm text-gray-600 mt-1">{proposal.description}</p>
                      <p className="text-sm text-gray-500 mt-2">
                        Valor: R$ {proposal.amount} | Prazo: {proposal.deadline} dias
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded text-sm ${
                      proposal.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      proposal.status === 'accepted' ? 'bg-green-100 text-green-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {proposal.status === 'pending' ? 'Pendente' :
                       proposal.status === 'accepted' ? 'Aceita' : 'Recusada'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Contratos Ativos</h2>
            {activeContracts.map(contract => {
              const project = data.projects.find(p => p.id === contract.projectId);
              return (
                <div key={contract.id} className="border-b pb-4 mb-4">
                  <h3 className="font-semibold">{project.title}</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Valor Total: R$ {contract.amount} | Você Recebe: R$ {contract.consultantTotal.toFixed(2)}
                  </p>
                  <p className="text-xs text-gray-500">(10% de comissão deduzida)</p>
                  <div className="mt-2 flex gap-2">
                    <button
                      onClick={() => { setSelectedItem(contract); setCurrentPage('chat'); }}
                      className="bg-indigo-600 text-white px-3 py-1 rounded text-sm hover:bg-indigo-700"
                    >
                      Chat
                    </button>
                    {contract.stage === 'development' && (
                      <button
                        onClick={() => markAsDelivered(contract.id)}
                        className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
                      >
                        Marcar como Entregue
                      </button>
                    )}
                    {contract.stage === 'final' && (
                      <button
                        onClick={() => markAsCompleted(contract.id)}
                        className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
                      >
                        Marcar como Completo
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  // 4. Catálogo de Consultores
  const CatalogPage = () => {
    const consultants = data.users.filter(u => u.role === 'consultant');
    const filteredConsultants = consultants.filter(c => {
      if (filters.area && !c.area.toLowerCase().includes(filters.area.toLowerCase())) return false;
      if (filters.city && !c.city.toLowerCase().includes(filters.city.toLowerCase())) return false;
      if (filters.maxRate && c.hourlyRate > parseFloat(filters.maxRate)) return false;
      return true;
    });

    return (
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-white shadow-sm p-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-indigo-600">Catálogo de Consultores</h1>
          <button onClick={() => setCurrentPage('clientDashboard')} className="text-indigo-600 hover:text-indigo-800">
            Voltar ao Dashboard
          </button>
        </nav>

        <div className="p-6">
          <div className="bg-white rounded-lg shadow p-4 mb-6">
            <div className="flex gap-4 items-center">
              <Filter size={20} className="text-gray-600" />
              <input
                type="text"
                placeholder="Filtrar por área"
                className="flex-1 p-2 border rounded"
                onChange={(e) => setFilters({ ...filters, area: e.target.value })}
              />
              <input
                type="text"
                placeholder="Filtrar por cidade"
                className="flex-1 p-2 border rounded"
                onChange={(e) => setFilters({ ...filters, city: e.target.value })}
              />
              <input
                type="number"
                placeholder="Taxa máxima (R$/hora)"
                className="flex-1 p-2 border rounded"
                onChange={(e) => setFilters({ ...filters, maxRate: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            {filteredConsultants.map(consultant => (
              <div key={consultant.id} className="bg-white rounded-lg shadow p-6">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="text-xl font-semibold">{consultant.name}</h3>
                    <p className="text-indigo-600">{consultant.area}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-green-600">R$ {consultant.hourlyRate}</p>
                    <p className="text-sm text-gray-600">/hora</p>
                  </div>
                </div>
                <p className="text-gray-600 text-sm mb-3">{consultant.bio}</p>
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm text-gray-600">{consultant.city}</p>
                    <p className="text-yellow-600">⭐ {consultant.rating || 'Sem avaliações'}</p>
                  </div>
                  <button
                    onClick={() => { setSelectedItem(consultant); setCurrentPage('consultantProfile'); }}
                    className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
                  >
                    Ver Perfil
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  // 5. Publicar Nova Demanda
  const NewProjectPage = () => {
    const [projectData, setProjectData] = useState({});

    return (
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-white shadow-sm p-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-indigo-600">Nova Demanda</h1>
          <button onClick={() => setCurrentPage('clientDashboard')} className="text-indigo-600 hover:text-indigo-800">
            Cancelar
          </button>
        </nav>

        <div className="p-6 max-w-2xl mx-auto">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Descreva sua necessidade</h2>
            
            <input
              type="text"
              placeholder="Título da demanda"
              className="w-full p-3 border rounded mb-4"
              onChange={(e) => setProjectData({ ...projectData, title: e.target.value })}
            />
            
            <textarea
              placeholder="Descrição detalhada do projeto"
              className="w-full p-3 border rounded mb-4 h-32"
              onChange={(e) => setProjectData({ ...projectData, description: e.target.value })}
            />
            
            <select
              className="w-full p-3 border rounded mb-4"
              onChange={(e) => setProjectData({ ...projectData, area: e.target.value })}
            >
              <option value="">Selecione a área</option>
              <option value="Marketing Digital">Marketing Digital</option>
              <option value="Desenvolvimento">Desenvolvimento</option>
              <option value="Design">Design</option>
              <option value="Consultoria Financeira">Consultoria Financeira</option>
              <option value="Recursos Humanos">Recursos Humanos</option>
            </select>
            
            <input
              type="number"
              placeholder="Orçamento estimado (R$)"
              className="w-full p-3 border rounded mb-4"
              onChange={(e) => setProjectData({ ...projectData, budget: parseFloat(e.target.value) })}
            />
            
            <button
              onClick={() => createProject(projectData)}
              className="w-full bg-indigo-600 text-white p-3 rounded font-semibold hover:bg-indigo-700"
            >
              Publicar Demanda
            </button>
          </div>
        </div>
      </div>
    );
  };

  // 6. Propostas e Chat
  const ProposalsPage = () => {
    const proposals = data.proposals.filter(p => p.projectId === selectedItem.id);

    return (
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-white shadow-sm p-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-indigo-600">Propostas Recebidas</h1>
          <button onClick={() => setCurrentPage('clientDashboard')} className="text-indigo-600 hover:text-indigo-800">
            Voltar
          </button>
        </nav>

        <div className="p-6 max-w-4xl mx-auto">
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <h2 className="text-xl font-semibold">{selectedItem.title}</h2>
            <p className="text-gray-600">{selectedItem.description}</p>
          </div>

          {proposals.map(proposal => (
            <div key={proposal.id} className="bg-white rounded-lg shadow p-6 mb-4">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold">{proposal.consultantName}</h3>
                  <p className="text-gray-600">{proposal.description}</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-green-600">R$ {proposal.amount}</p>
                  <p className="text-sm text-gray-600">{proposal.deadline} dias</p>
                </div>
              </div>
              
              {proposal.status === 'pending' && (
                <div className="flex gap-2">
                  <button
                    onClick={() => acceptProposal(proposal.id)}
                    className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 flex items-center gap-2"
                  >
                    <Check size={20} /> Aceitar Proposta
                  </button>
                  <button className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 flex items-center gap-2">
                    <X size={20} /> Recusar
                  </button>
                </div>
              )}
              
              {proposal.status === 'accepted' && (
                <span className="text-green-600 font-semibold">✓ Proposta Aceita</span>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Lista de projetos para consultores
  const ProjectListPage = () => {
    const openProjects = data.projects.filter(p => p.status === 'open');
    const [showProposalForm, setShowProposalForm] = useState(null);
    const [proposalData, setProposalData] = useState({});

    return (
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-white shadow-sm p-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-indigo-600">Demandas Disponíveis</h1>
          <button onClick={() => setCurrentPage('consultantDashboard')} className="text-indigo-600 hover:text-indigo-800">
            Voltar
          </button>
        </nav>

        <div className="p-6">
          {openProjects.map(project => (
            <div key={project.id} className="bg-white rounded-lg shadow p-6 mb-4">
              <h3 className="text-xl font-semibold mb-2">{project.title}</h3>
              <p className="text-gray-600 mb-3">{project.description}</p>
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm text-gray-600">Área: {project.area}</p>
                  <p className="text-lg font-bold text-green-600">Orçamento: R$ {project.budget}</p>
                </div>
                <button
                  onClick={() => setShowProposalForm(project.id)}
                  className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
                >
                  Enviar Proposta
                </button>
              </div>

              {showProposalForm === project.id && (
                <div className="mt-4 p-4 bg-gray-50 rounded">
                  <h4 className="font-semibold mb-3">Sua Proposta</h4>
                  <textarea
                    placeholder="Descreva sua proposta"
                    className="w-full p-3 border rounded mb-3"
                    onChange={(e) => setProposalData({ ...proposalData, description: e.target.value })}
                  />
                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <input
                      type="number"
                      placeholder="Valor (R$)"
                      className="p-3 border rounded"
                      onChange={(e) => setProposalData({ ...proposalData, amount: parseFloat(e.target.value) })}
                    />
                    <input
                      type="number"
                      placeholder="Prazo (dias)"
                      className="p-3 border rounded"
                      onChange={(e) => setProposalData({ ...proposalData, deadline: e.target.value })}
                    />
                  </div>
                  <button
                    onClick={() => { submitProposal(project.id, proposalData); setShowProposalForm(null); }}
                    className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                  >
                    Enviar Proposta
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Chat
  const ChatPage = () => {
    const contract = selectedItem;
    const otherUserId = currentUser.role === 'client' ? contract.consultantId : contract.clientId;
    const messages = data.messages.filter(m => m.contractId === contract.id);
    const [messageText, setMessageText] = useState('');

    return (
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-white shadow-sm p-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-indigo-600">Chat Seguro</h1>
          <button onClick={() => setCurrentPage(currentUser.role === 'client' ? 'clientDashboard' : 'consultantDashboard')} className="text-indigo-600 hover:text-indigo-800">
            Voltar
          </button>
        </nav>

        <div className="p-6 max-w-4xl mx-auto">
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-4">
            <p className="text-sm">⚠️ Este é um chat seguro. Não compartilhe emails, telefones ou links externos.</p>
          </div>

          <div className="bg-white rounded-lg shadow p-6 h-96 overflow-y-auto mb-4">
            {messages.map(msg => (
              <div key={msg.id} className={`mb-4 ${msg.senderId === currentUser.id ? 'text-right' : ''}`}>
                <div className={`inline-block p-3 rounded ${
                  msg.senderId === currentUser.id ? 'bg-indigo-600 text-white' : 'bg-gray-200'
                }`}>
                  {msg.text}
                </div>
                <p className="text-xs text-gray-500 mt-1">{new Date(msg.createdAt).toLocaleString()}</p>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Digite sua mensagem..."
              className="flex-1 p-3 border rounded"
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
            />
            <button
              onClick={() => { sendMessage(otherUserId, contract.id, messageText); setMessageText(''); }}
              className="bg-indigo-600 text-white px-6 py-3 rounded hover:bg-indigo-700 flex items-center gap-2"
            >
              <Send size={20} /> Enviar
            </button>
          </div>
        </div>
      </div>
    );
  };

  // 8. Timesheet
  const TimesheetPage = () => {
    const myContracts = data.contracts.filter(c => c.consultantId === currentUser.id && c.status === 'active');
    const [selectedContract, setSelectedContract] = useState(null);
    const [timesheetData, setTimesheetData] = useState({});

    return (
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-white shadow-sm p-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-indigo-600">Registro de Horas</h1>
          <button onClick={() => setCurrentPage('consultantDashboard')} className="text-indigo-600 hover:text-indigo-800">
            Voltar
          </button>
        </nav>

        <div className="p-6 max-w-4xl mx-auto">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Registrar Horas Trabalhadas</h2>
            
            <select
              className="w-full p-3 border rounded mb-4"
              onChange={(e) => setSelectedContract(e.target.value)}
            >
              <option value="">Selecione o contrato</option>
              {myContracts.map(c => {
                const project = data.projects.find(p => p.id === c.projectId);
                return <option key={c.id} value={c.id}>{project.title}</option>;
              })}
            </select>

            {selectedContract && (
              <>
                <input
                  type="date"
                  className="w-full p-3 border rounded mb-3"
                  onChange={(e) => setTimesheetData({ ...timesheetData, date: e.target.value })}
                />
                <input
                  type="number"
                  placeholder="Horas trabalhadas"
                  className="w-full p-3 border rounded mb-3"
                  onChange={(e) => setTimesheetData({ ...timesheetData, hours: parseFloat(e.target.value) })}
                />
                <textarea
                  placeholder="Descrição das atividades"
                  className="w-full p-3 border rounded mb-3"
                  onChange={(e) => setTimesheetData({ ...timesheetData, description: e.target.value })}
                />
                <button
                  onClick={() => addTimesheet(parseInt(selectedContract), timesheetData.hours, timesheetData.description, timesheetData.date)}
                  className="w-full bg-indigo-600 text-white p-3 rounded hover:bg-indigo-700"
                >
                  Registrar Horas
                </button>
              </>
            )}
          </div>

          <div className="bg-white rounded-lg shadow p-6 mt-6">
            <h2 className="text-xl font-semibold mb-4">Horas Registradas</h2>
            {data.timesheets.filter(t => t.consultantId === currentUser.id).map(timesheet => {
              const contract = data.contracts.find(c => c.id === timesheet.contractId);
              const project = data.projects.find(p => p.id === contract.projectId);
              return (
                <div key={timesheet.id} className="border-b pb-3 mb-3">
                  <p className="font-semibold">{project.title}</p>
                  <p className="text-sm text-gray-600">{timesheet.date} - {timesheet.hours}h</p>
                  <p className="text-sm">{timesheet.description}</p>
                  <span className={`text-xs px-2 py-1 rounded ${
                    timesheet.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'
                  }`}>
                    {timesheet.status === 'pending' ? 'Pendente' : 'Aprovado'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  // 9. Avaliação
  const ReviewPage = () => {
    const completedContracts = data.contracts.filter(c => 
      (c.clientId === currentUser.id || c.consultantId === currentUser.id) && 
      c.status === 'completed'
    );
    const [selectedContract, setSelectedContract] = useState(null);
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState('');

    return (
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-white shadow-sm p-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-indigo-600">Avaliar</h1>
          <button onClick={() => setCurrentPage(currentUser.role === 'client' ? 'clientDashboard' : 'consultantDashboard')} className="text-indigo-600 hover:text-indigo-800">
            Voltar
          </button>
        </nav>

        <div className="p-6 max-w-2xl mx-auto">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Deixe sua avaliação</h2>
            
            <select
              className="w-full p-3 border rounded mb-4"
              onChange={(e) => setSelectedContract(e.target.value)}
            >
              <option value="">Selecione o projeto concluído</option>
              {completedContracts.map(c => {
                const project = data.projects.find(p => p.id === c.projectId);
                return <option key={c.id} value={c.id}>{project.title}</option>;
              })}
            </select>

            {selectedContract && (
              <>
                <div className="mb-4">
                  <label className="block mb-2 font-semibold">Avaliação</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map(star => (
                      <button
                        key={star}
                        onClick={() => setRating(star)}
                        className={`text-3xl ${star <= rating ? 'text-yellow-500' : 'text-gray-300'}`}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                </div>
                
                <textarea
                  placeholder="Comentário (opcional)"
                  className="w-full p-3 border rounded mb-4 h-32"
                  onChange={(e) => setComment(e.target.value)}
                />
                
                <button
                  onClick={() => addReview(parseInt(selectedContract), rating, comment)}
                  className="w-full bg-indigo-600 text-white p-3 rounded hover:bg-indigo-700"
                >
                  Enviar Avaliação
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    );
  };

  // 10. Painel Admin
  const AdminPanel = () => {
    const totalUsers = data.users.length;
    const totalContracts = data.contracts.length;
    const totalRevenue = data.payments.filter(p => p.status === 'completed').reduce((sum, p) => sum + p.amount, 0);
    const platformFees = totalRevenue * 0.10;

    return (
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-white shadow-sm p-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-indigo-600">Painel Administrativo</h1>
          <button onClick={() => { setCurrentUser(null); setCurrentPage('login'); }} className="text-red-600 hover:text-red-800">
            <LogOut size={20} />
          </button>
        </nav>

        <div className="p-6">
          <div className="grid grid-cols-4 gap-6 mb-6">
            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600">Total de Usuários</p>
                  <p className="text-3xl font-bold text-indigo-600">{totalUsers}</p>
                </div>
                <Users className="text-indigo-600" size={40} />
              </div>
            </div>
            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600">Contratos</p>
                  <p className="text-3xl font-bold text-green-600">{totalContracts}</p>
                </div>
                <FileText className="text-green-600" size={40} />
              </div>
            </div>
            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600">Receita Total</p>
                  <p className="text-3xl font-bold text-blue-600">R$ {totalRevenue.toFixed(2)}</p>
                </div>
                <TrendingUp className="text-blue-600" size={40} />
              </div>
            </div>
            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600">Comissões (10%)</p>
                  <p className="text-3xl font-bold text-purple-600">R$ {platformFees.toFixed(2)}</p>
                </div>
                <DollarSign className="text-purple-600" size={40} />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">Usuários Recentes</h2>
              {data.users.slice(-5).reverse().map(user => (
                <div key={user.id} className="border-b pb-2 mb-2">
                  <p className="font-semibold">{user.name}</p>
                  <p className="text-sm text-gray-600">{user.email} - {user.role}</p>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">Contratos Ativos</h2>
              {data.contracts.filter(c => c.status === 'active').map(contract => {
                const project = data.projects.find(p => p.id === contract.projectId);
                return (
                  <div key={contract.id} className="border-b pb-2 mb-2">
                    <p className="font-semibold">{project.title}</p>
                    <p className="text-sm text-gray-600">R$ {contract.amount} - {contract.stage}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Renderização Principal
  return (
    <div>
      {currentPage === 'login' && <LoginPage />}
      {currentPage === 'clientDashboard' && <ClientDashboard />}
      {currentPage === 'consultantDashboard' && <ConsultantDashboard />}
      {currentPage === 'catalog' && <CatalogPage />}
      {currentPage === 'newProject' && <NewProjectPage />}
      {currentPage === 'proposals' && <ProposalsPage />}
      {currentPage === 'projectList' && <ProjectListPage />}
      {currentPage === 'chat' && <ChatPage />}
      {currentPage === 'timesheet' && <TimesheetPage />}
      {currentPage === 'review' && <ReviewPage />}
      {currentPage === 'adminPanel' && <AdminPanel />}
    </div>
  );
};

export default MatchProApp;