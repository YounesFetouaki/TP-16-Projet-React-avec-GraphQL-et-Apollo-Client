import './App.css';
import { useQuery, useMutation, gql } from '@apollo/client';
import { useState } from 'react';

// --- GraphQL Definitions ---
const GET_COMPTES = gql`
  query GetComptes {
    allComptes {
      id
      solde
      dateCreation
      type
    }
  }
`;

const GET_TRANSACTIONS = gql`
  query GetTransactions {
    allTransactions {
      id
      montant
      date
      type
      compte {
        id
      }
    }
  }
`;

const SAVE_COMPTE = gql`
  mutation SaveCompte($compte: CompteInput) {
    saveCompte(compte: $compte) {
      id
      solde
      type
    }
  }
`;

const ADD_TRANSACTION = gql`
  mutation AddTransaction($transaction: TransactionRequest) {
    addTransaction(transaction: $transaction) {
      id
      montant
      type
      date
    }
  }
`;

function App() {
  // --- State for Forms ---
  const [compteForm, setCompteForm] = useState({ solde: '', type: 'COURANT' });
  const [transactionForm, setTransactionForm] = useState({ compteId: '', montant: '', type: 'DEPOT' });

  // --- Queries ---
  const { loading: loadingComptes, error: errorComptes, data: dataComptes } = useQuery(GET_COMPTES);
  const { loading: loadingTransactions, error: errorTransactions, data: dataTransactions } = useQuery(GET_TRANSACTIONS);

  // --- Mutations ---
  const [saveCompte] = useMutation(SAVE_COMPTE, {
    refetchQueries: [{ query: GET_COMPTES }],
  });

  const [addTransaction] = useMutation(ADD_TRANSACTION, {
    refetchQueries: [{ query: GET_TRANSACTIONS }, { query: GET_COMPTES }],
  });

  // --- Handlers ---
  const handleCompteSubmit = (e) => {
    e.preventDefault();
    const dateCreation = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    saveCompte({
      variables: {
        compte: {
          solde: parseFloat(compteForm.solde),
          dateCreation: dateCreation,
          type: compteForm.type
        }
      }
    });
    setCompteForm({ ...compteForm, solde: '' }); // Reset partial form
  };

  const handleTransactionSubmit = (e) => {
    e.preventDefault();
    const date = new Date().toISOString().split('T')[0];
    addTransaction({
      variables: {
        transaction: {
          compteId: transactionForm.compteId,
          montant: parseFloat(transactionForm.montant),
          date: date,
          type: transactionForm.type
        }
      }
    });
    setTransactionForm({ ...transactionForm, montant: '', compteId: '' });
  };

  if (loadingComptes || loadingTransactions) return <p>Chargement...</p>;
  if (errorComptes) return <p>Erreur Comptes: {errorComptes.message}</p>;
  if (errorTransactions) return <p>Erreur Transactions: {errorTransactions.message}</p>;

  return (
    <div className="App">
      <h1>Gestion des Comptes et Transactions</h1>

      <div className="container">

        {/* --- LEFT SECTION: COMPTES --- */}
        <div className="section">
          <h3>Comptes</h3>
          <form onSubmit={handleCompteSubmit}>
            <div className="form-group">
              <label>Solde :</label>
              <input
                type="number"
                className="form-control"
                placeholder="Entrez le solde initial"
                value={compteForm.solde}
                onChange={(e) => setCompteForm({ ...compteForm, solde: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Type :</label>
              <select
                className="form-control"
                value={compteForm.type}
                onChange={(e) => setCompteForm({ ...compteForm, type: e.target.value })}
              >
                <option value="COURANT">Courant</option>
                <option value="EPARGNE">Epargne</option>
              </select>
            </div>
            <button type="submit" className="btn btn-primary">Créer un compte</button>
          </form>

          <div className="list-header">Liste des Comptes</div>
          <div className="list-content">
            {dataComptes.allComptes.map((compte) => (
              <div key={compte.id} className="card">
                <div className="card-row"><span className="card-label">ID:</span> {compte.id}</div>
                <div className="card-row"><span className="card-label">Solde:</span> {compte.solde}€</div>
                <div className="card-row"><span className="card-label">Date de création:</span> {compte.dateCreation}</div>
                <div className="card-row">
                  <span className={`badge badge-${compte.type.toLowerCase()}`}>{compte.type}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* --- RIGHT SECTION: TRANSACTIONS --- */}
        <div className="section">
          <h3>Transactions</h3>
          <form onSubmit={handleTransactionSubmit}>
            <div className="form-group">
              <label>Compte ID :</label>
              <input
                type="text"
                className="form-control"
                placeholder="ID du compte"
                value={transactionForm.compteId}
                onChange={(e) => setTransactionForm({ ...transactionForm, compteId: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Montant :</label>
              <input
                type="number"
                className="form-control"
                placeholder="Montant"
                value={transactionForm.montant}
                onChange={(e) => setTransactionForm({ ...transactionForm, montant: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Type :</label>
              <select
                className="form-control"
                value={transactionForm.type}
                onChange={(e) => setTransactionForm({ ...transactionForm, type: e.target.value })}
              >
                <option value="DEPOT">Dépôt</option>
                <option value="RETRAIT">Retrait</option>
              </select>
            </div>
            <button type="submit" className="btn btn-success">Ajouter Transaction</button>
          </form>

          <div className="list-header">Liste des Transactions</div>
          <div className="list-content">
            {dataTransactions.allTransactions.map((tx) => (
              <div key={tx.id} className="card">
                <div className="card-row"><span className="card-label">ID:</span> {tx.id}</div>
                <div className="card-row">
                  <span className={`badge badge-${tx.type.toLowerCase()}`}>{tx.type}</span>
                </div>
                <div className="card-row"><span className="card-label">Montant:</span> {tx.montant}€</div>
                <div className="card-row"><span className="card-label">Date:</span> {tx.date}</div>
                <div className="card-row"><span className="card-label">Compte:</span> {tx.compte ? tx.compte.id : 'N/A'}</div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}

export default App;
