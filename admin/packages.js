
        // DOM Elements
        const toggleSidebar = document.getElementById('toggle-sidebar');
        const mobileMenuClose = document.getElementById('mobile-menu-close');
        const sidebar = document.getElementById('sidebar');
        const mainContent = document.getElementById('main-content');
        const sidebarOverlay = document.getElementById('sidebar-overlay');
        const priceUpdateModal = new bootstrap.Modal(document.getElementById('priceUpdateModal'));
        const priceUpdateForm = document.getElementById('priceUpdateForm');
        
        // Package IDs
        const PACKAGE_IDS = {
            BASIC: 1,
            STANDARD: 2,
            PREMIUM: 3
        };
        
        // API Endpoints
        const API = {
            GET_PRICES: `${base_url}services/`,
            UPDATE_PRICE:  `${base_url}services/update-prices/`
        };
        
        // Initialize the page
        document.addEventListener('DOMContentLoaded', function() {
            setupSidebar();
            setupEventListeners();
            fetchPackagePrices();
        });
        
        // Setup sidebar functionality
        function setupSidebar() {
            // Check screen size on load
            checkScreenSize();
            
            // Add event listener for window resize
            window.addEventListener('resize', checkScreenSize);
            
            function checkScreenSize() {
                if (window.innerWidth <= 767.98) {
                    // Mobile view
                    toggleSidebar.style.display = 'block';
                    sidebar.classList.remove('expanded');
                    mainContent.classList.remove('expanded');
                    sidebarOverlay.classList.remove('active');
                } else if (window.innerWidth <= 991.98) {
                    // Tablet view - collapsed sidebar by default
                    toggleSidebar.style.display = 'block';
                    sidebar.classList.remove('expanded');
                    mainContent.classList.remove('expanded');
                } else {
                    // Desktop view - full sidebar
                    toggleSidebar.style.display = 'none';
                    sidebar.classList.add('expanded');
                    mainContent.classList.add('expanded');
                }
            }
        }
        
        // Setup event listeners
        function setupEventListeners() {
            // Toggle sidebar for desktop (medium screens)
            toggleSidebar.addEventListener('click', function() {
                if (window.innerWidth <= 991.98) {
                    // For medium screens, toggle expanded class
                    sidebar.classList.toggle('expanded');
                    mainContent.classList.toggle('expanded');
                } else {
                    // For mobile, show/hide sidebar with overlay
                    sidebar.classList.toggle('expanded');
                    sidebarOverlay.classList.toggle('active');
                }
            });
            
            // Close sidebar on mobile when clicking close button
            mobileMenuClose.addEventListener('click', function() {
                sidebar.classList.remove('expanded');
                sidebarOverlay.classList.remove('active');
            });
            
            // Close sidebar when clicking on overlay
            sidebarOverlay.addEventListener('click', function() {
                sidebar.classList.remove('expanded');
                sidebarOverlay.classList.remove('active');
            });
            
            // Update price button click handlers
            document.querySelectorAll('.update-price-btn').forEach(button => {
                button.addEventListener('click', function() {
                    const packageId = this.getAttribute('data-package-id');
                    const packageName = this.getAttribute('data-package-name');
                    
                    // Set modal values
                    document.getElementById('packageId').value = packageId;
                    document.getElementById('packageName').value = packageName;
                    
                    // Get current price to pre-fill the form
                    let currentPrice = 0;
                    switch(parseInt(packageId)) {
                        case PACKAGE_IDS.BASIC:
                            currentPrice = document.getElementById('basic-price').textContent.replace('Ksh', '').trim();
                            break;
                        case PACKAGE_IDS.STANDARD:
                            currentPrice = document.getElementById('standard-price').textContent.replace('Ksh', '').trim();
                            break;
                        case PACKAGE_IDS.PREMIUM:
                            currentPrice = document.getElementById('premium-price').textContent.replace('Ksh', '').trim();
                            break;
                    }
                    
                    document.getElementById('newPrice').value = currentPrice;
                    
                    // Show modal
                    priceUpdateModal.show();
                });
            });
            
            // Price update form submission
            priceUpdateForm.addEventListener('submit', function(e) {
                e.preventDefault();
                
                const packageId = document.getElementById('packageId').value;
                const newPrice = document.getElementById('newPrice').value;
                
                if (!newPrice || isNaN(newPrice)) {
                    createToast('Please enter a valid price', 'error');
                    return;
                }
                
                updatePackagePrice(packageId, newPrice);
            });
        }







        
        // Fetch package prices from API
        async function fetchPackagePrices() {
            try {
                const response= await fetch(API.GET_PRICES)
                const responseData=await response.json()

                if(responseData.success){


                    responseData.data.forEach(pkg => {
                            // Map the API package IDs to our static IDs
                            let displayId;
                            switch(pkg.id) {
                                case 1: // Basic Wash
                                    displayId = PACKAGE_IDS.BASIC;
                                    break;
                                case 2: // Full Detail (Standard)
                                    displayId = PACKAGE_IDS.STANDARD;
                                    break;
                                case 3: // Engine Clean (Premium)
                                    displayId = PACKAGE_IDS.PREMIUM;
                                    break;
                                default:
                                    createToast('Unknown package ID from API:', pkg.id, 'error');
                                    return;
                            }
                            updatePriceDisplay(displayId, parseFloat(pkg.price));
                                });
                    } else {
                        createToast('Failed to fetch package prices', 'error');
                        // Set default prices if API fails
                      /*  updatePriceDisplay(PACKAGE_IDS.BASIC, 0.00);
                        updatePriceDisplay(PACKAGE_IDS.STANDARD, 0.00);
                        updatePriceDisplay(PACKAGE_IDS.PREMIUM, 0.00);*/
                    }
               // })



               // }
            } catch (error) {

                 createToast('Error fetching package prices:', 'error');
                
            }
        }

            /*
            fetch(API.GET_PRICES)
                .then(response => {
                    if (!response.ok) {
                         createToast('Network response was not ok!, Failed to load package prices', 'error');
                    }
                    return response.json();
                })
                .then(data => {
                    if (data.success) {
                        data.data.forEach(pkg => {
                            // Map the API package IDs to our static IDs
                            let displayId;
                            switch(pkg.id) {
                                case 1: // Basic Wash
                                    displayId = PACKAGE_IDS.BASIC;
                                    break;
                                case 2: // Full Detail (Standard)
                                    displayId = PACKAGE_IDS.STANDARD;
                                    break;
                                case 3: // Engine Clean (Premium)
                                    displayId = PACKAGE_IDS.PREMIUM;
                                    break;
                                default:
                                    createToast('Unknown package ID from API:', pkg.id, 'error');
                                    return;
                            }
                            updatePriceDisplay(displayId, parseFloat(pkg.price));
                        });
                    } else {
                        createToast('Failed to fetch package prices', 'error');
                        // Set default prices if API fails
                      /*  updatePriceDisplay(PACKAGE_IDS.BASIC, 0.00);
                        updatePriceDisplay(PACKAGE_IDS.STANDARD, 0.00);
                        updatePriceDisplay(PACKAGE_IDS.PREMIUM, 0.00);*
                    }
                })
                .catch(error => {
                    createToast('Error fetching package prices:', 'error');
                    // Set default prices if API fails
                  /*  updatePriceDisplay(PACKAGE_IDS.BASIC, 5.00);
                    updatePriceDisplay(PACKAGE_IDS.STANDARD, 15.00);
                    updatePriceDisplay(PACKAGE_IDS.PREMIUM, 10.00);
                });
        }


*/










        
        // Update package price display
        function updatePriceDisplay(packageId, price) {
            const formattedPrice = `Ksh ${price.toFixed(2)}`;
            
            switch(parseInt(packageId)) {
                case PACKAGE_IDS.BASIC:
                    document.getElementById('basic-price').textContent = formattedPrice;
                    break;
                case PACKAGE_IDS.STANDARD:
                    document.getElementById('standard-price').textContent = formattedPrice;
                    break;
                case PACKAGE_IDS.PREMIUM:
                    document.getElementById('premium-price').textContent = formattedPrice;
                    break;
                default:
                    console.error('Unknown package ID:', packageId);
            }
        }
        
        // Update package price via API
        function updatePackagePrice(packageId, newPrice) {
            // Map our static IDs to API package IDs
            let apiPackageId;
            switch(parseInt(packageId)) {
                case PACKAGE_IDS.BASIC:
                    apiPackageId = 1; // Basic Wash
                    break;
                case PACKAGE_IDS.STANDARD:
                    apiPackageId = 2; // Full Detail (Standard)
                    break;
                case PACKAGE_IDS.PREMIUM:
                    apiPackageId = 3; // Engine Clean (Premium)
                    break;
                default:
                    createToast('Invalid package ID', 'error');
                    return;
            }
            
            fetch(API.UPDATE_PRICE, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    service_id: apiPackageId,
                    price: parseFloat(newPrice)
                })
            })
            .then(response => {
                if (!response.ok) {
                    createToast('Network response was not ok', 'error');
                }
                return response.json();
            })
            .then(data => {
                if (data.success) {
                    createToast(data.message, 'success');
                    updatePriceDisplay(packageId, parseFloat(newPrice));
                    priceUpdateModal.hide();
                } else {
                    createToast('Failed to update price: ' + (data.message || 'Unknown error'), 'error');
                }
            })
            .catch(error => {
                console.error('Error updating price:', error);
                createToast('An error occurred while updating the price', 'error');
            });
        }
     
    