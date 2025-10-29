import { Calculator } from './components/Calculator';
import { History } from './components/History';
import { Coins } from 'lucide-react';

function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-gray-50">
      <div className="container mx-auto px-4 py-8">
        <header className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Coins className="w-12 h-12 text-green-600" />
            <h1 className="text-4xl font-bold text-gray-900">Cash Minimizer</h1>
          </div>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Find the optimal payment and change combination that minimizes the total number
            of bills and coins exchanged in any transaction.
          </p>
        </header>

        <div className="space-y-8">
          <Calculator />
          <History />
        </div>

        <footer className="mt-16 text-center text-sm text-gray-500">
          <p>
            Technical Screening Solution - Demonstrates dynamic programming optimization,
            REST API design, and modern web development practices.
          </p>
        </footer>
      </div>
    </div>
  );
}

export default App;
