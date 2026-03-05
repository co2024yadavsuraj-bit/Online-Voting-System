// E-VoteX - Secure Online Voting System
// AngularJS Application Module and Controller

var votingApp = angular.module('votingApp', []);

votingApp.controller('MainController', function($scope, $timeout) {
    
    // ==================== DATA INITIALIZATION ====================
    
    // Initialize localStorage
    function initializeApp() {
        // Load existing data from localStorage or create new data
        if (!localStorage.getItem('evotex_voters')) {
            localStorage.setItem('evotex_voters', JSON.stringify([]));
        }
        if (!localStorage.getItem('evotex_candidates')) {
            localStorage.setItem('evotex_candidates', JSON.stringify([
                { id: 1, name: 'Rajesh Kumar', party: 'Indian National Congress', symbol: 'Hand', votes: 0, image: 'https://via.placeholder.com/150?text=Rajesh' },
                { id: 2, name: 'Priya Sharma', party: 'Bharatiya Janata Party', symbol: 'Lotus', votes: 0, image: 'https://via.placeholder.com/150?text=Priya' },
                { id: 3, name: 'Amit Patel', party: 'Aam Aadmi Party', symbol: 'Broom', votes: 0, image: 'https://via.placeholder.com/150?text=Amit' },
                { id: 4, name: 'Deepak Singh', party: 'Samajwadi Party', symbol: 'Bicycle', votes: 0, image: 'https://via.placeholder.com/150?text=Deepak' }
            ]));
        }
        if (!localStorage.getItem('evotex_votes')) {
            localStorage.setItem('evotex_votes', JSON.stringify([]));
        }
    }

    // ==================== SCOPE VARIABLES ====================
    
    $scope.currentPanel = 'home';
    $scope.currentUser = null;
    $scope.isAdmin = false;
    $scope.adminPanel = 'dashboard';
    $scope.userHasVoted = false;
    $scope.darkMode = localStorage.getItem('evotex_darkMode') === 'true' ? true : false;
    $scope.selectedCandidate = null;
    $scope.searchVoter = {
        name: '',
        voterId: '',
        voted: ''
    };
    
    // Registration form
    $scope.registration = {
        name: '',
        voterId: '',
        age: '',
        constituency: ''
    };
    
    // Login form
    $scope.login = {
        voterId: ''
    };
    
    // Admin login
    $scope.adminLogin = {
        username: '',
        password: ''
    };
    
    // New candidate form
    $scope.newCandidate = {
        name: '',
        party: '',
        symbol: ''
    };
    
    // Error and success messages
    $scope.errorMessage = '';
    $scope.successMessage = '';
    $scope.loginError = '';
    $scope.ageError = '';
    $scope.adminLoginError = '';
    
    // Load candidates and voters from localStorage
    $scope.loadData = function() {
        $scope.candidates = JSON.parse(localStorage.getItem('evotex_candidates')) || [];
        $scope.voters = JSON.parse(localStorage.getItem('evotex_voters')) || [];
        $scope.votes = JSON.parse(localStorage.getItem('evotex_votes')) || [];
    };
    
    // Save data to localStorage
    $scope.saveData = function() {
        localStorage.setItem('evotex_candidates', JSON.stringify($scope.candidates));
        localStorage.setItem('evotex_voters', JSON.stringify($scope.voters));
        localStorage.setItem('evotex_votes', JSON.stringify($scope.votes));
    };
    
    // ==================== VOTER REGISTRATION ====================
    
    $scope.registerVoter = function() {
        // Clear error messages
        $scope.errorMessage = '';
        $scope.successMessage = '';
        $scope.ageError = '';
        
        // Validation
        if (!$scope.registration.name || !$scope.registration.voterId || !$scope.registration.age || !$scope.registration.constituency) {
            $scope.errorMessage = 'All fields are required!';
            return;
        }
        
        // Age validation
        if ($scope.registration.age < 18) {
            $scope.ageError = 'You must be 18 years or above to register as a voter.';
            return;
        }
        
        // Check for duplicate Voter ID
        var isDuplicate = $scope.voters.some(function(voter) {
            return voter.voterId.toLowerCase() === $scope.registration.voterId.toLowerCase();
        });
        
        if (isDuplicate) {
            $scope.errorMessage = 'Voter ID already registered! Please use a different Voter ID.';
            return;
        }
        
        // Add new voter
        var newVoter = {
            name: $scope.registration.name,
            voterId: $scope.registration.voterId.toUpperCase(),
            age: parseInt($scope.registration.age),
            constituency: $scope.registration.constituency
        };
        
        $scope.voters.push(newVoter);
        $scope.saveData();
        
        // Show success message
        $scope.successMessage = 'Registration successful! Your Voter ID is: ' + newVoter.voterId;
        
        // Clear form
        $scope.registration = {
            name: '',
            voterId: '',
            age: '',
            constituency: ''
        };
        
        // Clear message after 3 seconds
        $timeout(function() {
            $scope.successMessage = '';
        }, 3000);
    };
    
    // ==================== VOTER LOGIN ====================
    
    $scope.voterLogin = function() {
        $scope.loginError = '';
        
        if (!$scope.login.voterId) {
            $scope.loginError = 'Please enter your Voter ID';
            return;
        }
        
        // Find voter
        var voter = $scope.voters.find(function(v) {
            return v.voterId.toLowerCase() === $scope.login.voterId.toLowerCase();
        });
        
        if (!voter) {
            $scope.loginError = 'Voter ID not found. Please register first!';
            return;
        }
        
        // Check if already voted
        var alreadyVoted = $scope.votes.some(function(vote) {
            return vote.voterId === voter.voterId;
        });
        
        $scope.currentUser = voter;
        $scope.currentPanel = 'voting';
        $scope.userHasVoted = alreadyVoted;
        $scope.login = { voterId: '' };
        $scope.loginError = '';
    };
    
    // ==================== VOTING SYSTEM ====================
    
    $scope.prepareVote = function(candidate) {
        $scope.selectedCandidate = candidate;
        var modal = new bootstrap.Modal(document.getElementById('voteConfirmModal'));
        modal.show();
    };
    
    $scope.confirmVote = function() {
        if ($scope.selectedCandidate) {
            $scope.castVote($scope.selectedCandidate.id);
            var modal = bootstrap.Modal.getInstance(document.getElementById('voteConfirmModal'));
            modal.hide();
        }
    };
    
    $scope.castVote = function(candidateId) {
        if (!$scope.currentUser) {
            alert('Please login first!');
            return;
        }
        
        // Check if already voted
        var alreadyVoted = $scope.votes.some(function(vote) {
            return vote.voterId === $scope.currentUser.voterId;
        });
        
        if (alreadyVoted) {
            alert('You have already voted!');
            return;
        }
        
        // Find candidate or NOTA
        var candidate;
        if (candidateId === 'NOTA') {
            candidate = { id: 'NOTA', name: 'NOTA', party: 'NOTA', votes: 0 };
        } else {
            candidate = $scope.candidates.find(function(c) {
                return c.id === candidateId;
            });
        }
        
        if (candidate) {
            // Increment vote count
            candidate.votes++;
            
            // Record vote
            var vote = {
                voterId: $scope.currentUser.voterId,
                candidateId: candidateId,
                timestamp: new Date().toISOString()
            };
            
            $scope.votes.push(vote);
            $scope.saveData();
            
            $scope.userHasVoted = true;
            $scope.drawPieChart();
            
            // Show thank you message
            $timeout(function() {
                alert('Thank you for voting! Your vote has been recorded.');
            }, 100);
        }
    };
    
    // ==================== ADMIN PANEL ====================
    
    $scope.showAdminLogin = function() {
        $scope.currentPanel = 'adminLogin';
        $scope.adminLogin = { username: '', password: '' };
        $scope.adminLoginError = '';
    };
    
    $scope.adminLogin = function() {
        $scope.adminLoginError = '';
        
        // Hardcoded admin credentials
        if ($scope.adminLogin.username === 'admin' && $scope.adminLogin.password === 'admin123') {
            $scope.isAdmin = true;
            $scope.adminPanel = 'dashboard';
            $scope.currentPanel = '';
        } else {
            $scope.adminLoginError = 'Invalid admin credentials!';
        }
    };
    
    // Add candidate (Admin only)
    $scope.addCandidate = function() {
        if (!$scope.newCandidate.name || !$scope.newCandidate.party || !$scope.newCandidate.symbol) {
            alert('Please fill all candidate fields!');
            return;
        }
        
        var newId = Math.max.apply(Math, $scope.candidates.map(function(c) { return c.id; })) + 1;
        
        var candidate = {
            id: newId,
            name: $scope.newCandidate.name,
            party: $scope.newCandidate.party,
            symbol: $scope.newCandidate.symbol,
            votes: 0
        };
        
        $scope.candidates.push(candidate);
        $scope.saveData();
        
        $scope.newCandidate = { name: '', party: '', symbol: '' };
        alert('Candidate added successfully!');
    };
    
    // Delete candidate (Admin only)
    $scope.deleteCandidate = function(candidateId) {
        if (confirm('Are you sure you want to delete this candidate?')) {
            $scope.candidates = $scope.candidates.filter(function(c) {
                return c.id !== candidateId;
            });
            $scope.saveData();
            alert('Candidate deleted!');
        }
    };
    
    // ==================== RESULTS & STATISTICS ====================
    
    $scope.getTotalVotes = function() {
        return $scope.votes ? $scope.votes.length : 0;
    };
    
    $scope.getVotingPercentage = function() {
        if ($scope.voters.length === 0) return 0;
        var percentage = ($scope.getTotalVotes() / $scope.voters.length) * 100;
        return Math.round(percentage);
    };
    
    $scope.getVotePercentage = function(candidateId) {
        var totalVotes = $scope.getTotalVotes();
        if (totalVotes === 0) return 0;
        
        var candidate = $scope.candidates.find(function(c) {
            return c.id === candidateId;
        });
        
        if (candidate) {
            var percentage = (candidate.votes / totalVotes) * 100;
            return Math.round(percentage);
        }
        return 0;
    };
    
    $scope.getWinner = function() {
        if ($scope.candidates.length === 0) return {};
        
        var winner = $scope.candidates.reduce(function(prev, current) {
            return (prev.votes > current.votes) ? prev : current;
        });
        
        return winner.votes > 0 ? winner : {};
    };
    
    $scope.isWinner = function(candidateId) {
        var winner = $scope.getWinner();
        return winner.id === candidateId && winner.votes > 0;
    };
    
    $scope.hasVoted = function(voterId) {
        return $scope.votes.some(function(vote) {
            return vote.voterId === voterId;
        });
    };
    
    // ==================== PANEL NAVIGATION ====================
    
    $scope.showPanel = function(panelName) {
        $scope.currentPanel = panelName;
        if (panelName === 'results') {
            $timeout(function() {
                $scope.drawPieChart();
            }, 100);
        }
    };
    
    $scope.viewResults = function() {
        $scope.showPanel('results');
    };
    
    // ==================== DARK MODE ====================
    
    $scope.toggleDarkMode = function() {
        $scope.darkMode = !$scope.darkMode;
        localStorage.setItem('evotex_darkMode', $scope.darkMode);
        document.body.classList.toggle('dark-mode', $scope.darkMode);
    };
    
    // Apply dark mode on load
    if ($scope.darkMode) {
        document.body.classList.add('dark-mode');
    }
    
    // ==================== DOWNLOAD & EXPORT FUNCTIONS ====================
    
    $scope.downloadReceipt = function() {
        if (!$scope.currentUser) return;
        
        var votedCandidate = $scope.votes.find(function(v) {
            return v.voterId === $scope.currentUser.voterId;
        });
        
        var candidateName = 'NOTA';
        if (votedCandidate && votedCandidate.candidateId !== 'NOTA') {
            var cand = $scope.candidates.find(function(c) {
                return c.id === votedCandidate.candidateId;
            });
            if (cand) candidateName = cand.name;
        }
        
        var receiptContent = 'VOTE RECEIPT\n';
        receiptContent += '=====================================\n';
        receiptContent += 'Election: General Election 2026\n';
        receiptContent += 'Date: ' + new Date().toLocaleDateString() + '\n\n';
        receiptContent += 'Voter Information:\n';
        receiptContent += 'Name: ' + $scope.currentUser.name + '\n';
        receiptContent += 'Voter ID: ' + $scope.currentUser.voterId + '\n';
        receiptContent += 'Constituency: ' + $scope.currentUser.constituency + '\n\n';
        receiptContent += 'Vote Information:\n';
        receiptContent += 'Voted For: ' + candidateName + '\n';
        receiptContent += 'Voting Time: ' + new Date().toLocaleString() + '\n\n';
        receiptContent += 'This receipt confirms that your vote has been recorded.\n';
        receiptContent += 'Keep this receipt for your records.\n';
        receiptContent += '=====================================\n';
        receiptContent += 'E-VoteX - Secure Online Voting System\n';
        
        var blob = new Blob([receiptContent], { type: 'text/plain' });
        var url = window.URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'vote_receipt_' + $scope.currentUser.voterId + '.txt';
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
    };
    
    $scope.exportResultsCSV = function() {
        var csv = 'Candidate Name,Party,Symbol,Votes,Percentage\n';
        
        $scope.candidates.forEach(function(candidate) {
            var percentage = $scope.getVotePercentage(candidate.id);
            csv += candidate.name + ',' + candidate.party + ',' + candidate.symbol + ',' + candidate.votes + ',' + percentage + '%\n';
        });
        
        // Add NOTA count
        var notaCount = $scope.votes.filter(function(v) { return v.candidateId === 'NOTA'; }).length;
        csv += 'NOTA,NOTA,NOTA,' + notaCount + ',' + (notaCount > 0 ? Math.round((notaCount / $scope.getTotalVotes()) * 100) : 0) + '%\n';
        
        csv += '\nSummary\n';
        csv += 'Total Voters,' + $scope.voters.length + '\n';
        csv += 'Total Votes Cast,' + $scope.getTotalVotes() + '\n';
        csv += 'Voting Rate,' + $scope.getVotingPercentage() + '%\n';
        
        var blob = new Blob([csv], { type: 'text/csv' });
        var url = window.URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'election_results_' + new Date().getTime() + '.csv';
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
    };
    
    // ==================== PIE CHART ====================
    
    $scope.drawPieChart = function() {
        $timeout(function() {
            var ctx = document.getElementById('pieChart');
            if (!ctx) return;
            
            // Destroy existing chart if it exists
            if (window.pieChartInstance) {
                window.pieChartInstance.destroy();
            }
            
            var labels = [];
            var data = [];
            var colors = ['#1e3c72', '#ff6b35', '#2ecc71', '#f39c12', '#e74c3c', '#9b59b6', '#3498db'];
            
            $scope.candidates.forEach(function(candidate, index) {
                labels.push(candidate.name);
                data.push(candidate.votes);
            });
            
            // Add NOTA
            var notaCount = $scope.votes.filter(function(v) { return v.candidateId === 'NOTA'; }).length;
            labels.push('NOTA');
            data.push(notaCount);
            
            window.pieChartInstance = new Chart(ctx, {
                type: 'doughnut',
                data: {
                    labels: labels,
                    datasets: [{
                        data: data,
                        backgroundColor: colors,
                        borderColor: '#fff',
                        borderWidth: 2
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: {
                                padding: 15,
                                font: { size: 12 }
                            }
                        }
                    }
                }
            });
        }, 200);
    };
    
    // ==================== LOGOUT ====================
    
    $scope.logout = function() {
        $scope.currentUser = null;
        $scope.isAdmin = false;
        $scope.currentPanel = 'home';
        $scope.userHasVoted = false;
        $scope.adminPanel = 'dashboard';
        $scope.login = { voterId: '' };
        $scope.adminLogin = { username: '', password: '' };
    };
    
    // ==================== ADMIN RESET FUNCTIONS ====================
    
    $scope.resetVotes = function() {
        if (confirm('Are you sure you want to reset all votes? This action cannot be undone!')) {
            // Reset vote counts for all candidates
            $scope.candidates.forEach(function(candidate) {
                candidate.votes = 0;
            });
            
            // Clear votes array
            $scope.votes = [];
            
            $scope.saveData();
            alert('All votes have been reset!');
        }
    };
    
    $scope.resetAllData = function() {
        if (confirm('WARNING: This will delete ALL election data including voters, candidates, and votes! This action cannot be undone!')) {
            if (confirm('Are you absolutely sure? Type "YES" to confirm this cannot be undone.')) {
                localStorage.removeItem('evotex_voters');
                localStorage.removeItem('evotex_candidates');
                localStorage.removeItem('evotex_votes');
                
                // Reinitialize
                initializeApp();
                $scope.loadData();
                
                alert('All data has been reset to default!');
            }
        }
    };
    
    // ==================== INITIALIZATION ====================
    
    // Initialize app on controller load
    initializeApp();
    $scope.loadData();
});
