import { BrowserRouter as Router, Routes,Route } from 'react-router-dom';
import './App.css';
import Home from './webpages/Home';
import UserAuthentication from './webpages/UserAuth';
import UserDashboard from './webpages/UserDashboard';
import InvestmentPortfolio from './webpages/InvestmentPortfolio';
import Projects from './webpages/Projects';
import Calendar from './webpages/Calendar';
import Reports from './webpages/Reports';
import { NotificationProvider } from './contexts/NotificationContext';

function App() {
  return (
    <div className="App">
      <NotificationProvider>
        <Router>
          <Routes>
            <Route path='/' element={<Home/>}/>
            <Route path='/get-started' element={<UserAuthentication/>}/>
            <Route path='/dashboard-home' element={<UserDashboard/>}/>
            <Route path='/investment-portfolio' element={<InvestmentPortfolio/>}/>
            <Route path='/projects' element={<Projects/>}/>
            <Route path='/calendar' element={<Calendar/>}/>
            <Route path='/reports' element={<Reports/>}/>
          </Routes>
        </Router>
      </NotificationProvider>
    </div>
  );
}

export default App;
