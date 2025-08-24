
        // Sidebar toggle functionality
        document.addEventListener('DOMContentLoaded', function() {
            const sidebar = document.getElementById('sidebar');
            const mainContent = document.getElementById('main-content');
            
            // Check screen size on load
            checkScreenSize();
            
            // Add event listener for window resize
            window.addEventListener('resize', checkScreenSize);
            
            function checkScreenSize() {
                if (window.innerWidth <= 991.98) {
                    // Medium screens - collapsed sidebar
                    sidebar.classList.remove('expanded');
                    mainContent.classList.remove('expanded');
                } else {
                    // Large screens - expanded sidebar
                    sidebar.classList.add('expanded');
                    mainContent.classList.add('expanded');
                }
                
                if (window.innerWidth <= 767.98) {
                    // Mobile - hidden sidebar
                    sidebar.style.width = '0';
                    sidebar.style.transform = 'translateX(-100%)';
                } else {
                    // Tablet/Desktop - visible sidebar
                    sidebar.style.width = '';
                    sidebar.style.transform = '';
                }
            }
            
           /* // Simulate loading user data
            setTimeout(() => {
                document.getElementById('name').textContent = 'Admin User';
                document.getElementById('userEmail').textContent = 'admin@groomstyle.com';
            }, 500);
            */
            
            // Load feedback data
            fetchFeedbacks();
        });

        // Function to format date
        function formatDate(dateString) {
            const date = new Date(dateString);
            return date.toLocaleString('en-US', {
                month: 'short', 
                day: 'numeric', 
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        }

        // Function to show toast notification
        function showToast(message, type = 'success') {
            const toastContainer = document.getElementById('toastContainer');
            const toast = document.createElement('div');
            toast.className = `toast show align-items-center text-white bg-${type === 'success' ? 'success' : 'danger'} border-0`;
            toast.role = 'alert';
            toast.setAttribute('aria-live', 'assertive');
            toast.setAttribute('aria-atomic', 'true');
            
            toast.innerHTML = `
                <div class="d-flex">
                    <div class="toast-body">
                        ${message}
                    </div>
                    <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
                </div>
            `;
            
            toastContainer.appendChild(toast);
            
            // Auto-remove toast after 5 seconds
            setTimeout(() => {
                toast.remove();
            }, 5000);
        }

        // Function to delete feedback
        async function deleteFeedback(feedbackId) {
            if (!confirm('Are you sure you want to delete this feedback?')) {
                return;
            }
            
            try {
                const server = await fetch(`${base_url}feedbacks/delete/${feedbackId}/`,{
                       method:"DELETE",
                });
                  const response=await server.json()
                if (response.success) {
                    createToast('Feedback deleted successfully', 'success');
                    // Remove the feedback card from UI
                    document.querySelector(`.feedback-card[data-id="${feedbackId}"]`).remove();
                    
                    // If no feedback left, show empty state
                    if (document.querySelectorAll('.feedback-card').length === 0) {
                        document.getElementById('feedbackList').innerHTML = `
                            <div class="empty-state">
                                <i class="fas fa-comment-dots"></i>
                                <h4>No feedback yet</h4>
                                <p>Customer feedback will appear here when available</p>
                            </div>
                        `;
                    }
                } else {
                    createToast(response.message || 'Failed to delete feedback'," error");
                }
            } catch (error) {
                console.error('Error deleting feedback:', error);
                createToast(error.message || 'Failed to delete feedback', 'error');
            }
        }

        // Function to render feedback items
        function renderFeedbackItems(feedbacks) {
            const feedbackList = document.getElementById('feedbackList');
            
            if (feedbacks.length === 0) {
                feedbackList.innerHTML = `
                    <div class="empty-state">
                        <i class="fas fa-comment-dots"></i>
                        <h4>No feedback yet</h4>
                        <p>Customer feedback will appear here when available</p>
                    </div>
                `;
                return;
            }
            
            feedbackList.innerHTML = ''; // Clear existing content
            
            feedbacks.forEach(feedback => {
                const feedbackCard = document.createElement('div');
                feedbackCard.className = 'feedback-card';
                feedbackCard.dataset.id = feedback.id;
                
                const status = 'open'; // Default status since it's not in the response
                const formattedDate = formatDate(feedback.created_at || new Date());
                const user = feedback.user || {};
                const userAvatar = user.img_url;
                const userName = user.name || 'Anonymous';
                const userEmail = user.email || 'No email provided';
                const userContact = user.contact || '';
                
                feedbackCard.innerHTML = `
                    <div class="feedback-header">
                        <div class="feedback-user">
                            <img src="${userAvatar}" alt="${userName}" class="feedback-user-avatar">
                            <h5 class="feedback-title">${userName}</h5>
                        </div>
                        <span class="feedback-status status-${status}">
                            ${status.charAt(0).toUpperCase() + status.slice(1)}
                        </span>
                    </div>
                    <div class="feedback-body">
                        <div class="feedback-meta">
                            <span class="feedback-email">${userEmail}</span>
                            <span class="feedback-date">${formattedDate}</span>
                        </div>
                        ${userContact ? `<p class="feedback-contact">Contact: ${userContact}</p>` : ''}
                        <p class="feedback-message">${feedback.feedback || 'No message content'}</p>
                        <div class="feedback-actions">
                            <small class="text-muted">ID: ${feedback.id}</small>
                            <button class="delete-btn" onclick="deleteFeedback('${feedback.id}')">
                                <i class="fas fa-trash"></i> Delete
                            </button>
                        </div>
                    </div>
                `;
                
                feedbackList.appendChild(feedbackCard);
            });
        }

        // Fetch feedbacks from server
        async function fetchFeedbacks() {
            try {
                const server = await fetch(`${base_url}feedbacks/all/`);
                
                    const response=await server.json()
                if (!response.success) {
                    createToast(response.message || "Failed to load feedbacks", "error");
                }
                
                if (!response.feedbacks || !Array.isArray(response.feedbacks)) {
                    createToast("Invalid response format: feedbacks is not an array", 'error');
                }
                
                renderFeedbackItems(response.feedbacks);
                
            } catch (error) {
                console.error('Error fetching feedbacks:', error);
                document.getElementById('feedbackList').innerHTML = `
                    <div class="alert alert-danger">
                        Unable to load feedbacks. Please try again later.
                    </div>
                `;
                createToast("Unable to load feedbacks", "error");
            }
        }
    