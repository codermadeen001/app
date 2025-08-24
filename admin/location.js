

        // Initialize the application
        document.addEventListener('DOMContentLoaded', function() {
            // Load wash points from server
            loadWashPoints();
            
            // Setup event listeners
            setupEventListeners();
        });

        // Load wash points from server
        async function loadWashPoints() {
            const loadingSpinner = document.getElementById('loadingSpinner');
            const locationsGrid = document.getElementById('locationsGrid');
            const noLocations = document.getElementById('noLocations');
            
            // Show loading spinner
            loadingSpinner.style.display = 'flex';
            locationsGrid.style.display = 'none';
            noLocations.style.display = 'none';


            try {
                const serverResponse=await fetch(`${base_url}washing/points/`)
                const serverData=await serverResponse.json()

                /* if (!response.ok) {
                        createToast('Network response was not ok','error');
                    }*/

                     if (serverData.payload.length === 0) {
                        showNoLocations();
                    } else {
                        renderLocations(serverData.payload);
                        updateStats(serverData.payload);
                    }

                
            } catch (error) {
                  console.error('Error fetching wash points:', error);
                    createToast('Failed to load wash points', 'error');
                    showNoLocations();
            }finally{
                   loadingSpinner.style.display = 'none';
                    locationsGrid.style.display = 'block';
            }


        }

            /*
            // Fetch wash points from server
            fetch(`${base_url}washing/points/`)
                .then(response => {
                    if (!response.ok) {
                        createToast('Network response was not ok','error');
                    }
                    return response.json();
                })
                .then(data => {
                    if (data.length === 0) {
                        showNoLocations();
                    } else {
                        renderLocations(data);
                        updateStats(data);
                    }
                })
                .catch(error => {
                    console.error('Error fetching wash points:', error);
                    createToast('Failed to load wash points', 'error');
                    showNoLocations();
                })
                .finally(() => {
                    loadingSpinner.style.display = 'none';
                    locationsGrid.style.display = 'block';
                });
        }*/
        // Show no locations state
        function showNoLocations() {
            const locationsGrid = document.getElementById('locationsGrid');
            const noLocations = document.getElementById('noLocations');
            
            locationsGrid.innerHTML = '';
            noLocations.style.display = 'block';
            
            // Update stats to show zeros
            document.getElementById('totalLocations').textContent = '0';
            document.getElementById('activeLocations').textContent = '0';
        }

        // Render locations
        function renderLocations(locations) {
            const locationsGrid = document.getElementById('locationsGrid');
            const noLocations = document.getElementById('noLocations');
            
            if (locations.length === 0) {
                showNoLocations();
                return;
            }
            
            noLocations.style.display = 'none';
            locationsGrid.innerHTML = '';
            
            locations.forEach(location => {
                const locationCard = document.createElement('div');
                locationCard.className = 'col-md-6 col-lg-4 mb-4';
                locationCard.innerHTML = `
                    <div class="location-card">
                        <div class="location-card-header">
                            <h5 class="location-card-title">${location.location_name}</h5>
                            <span class="badge bg-success">Active</span>
                        </div>
                        <div class="location-card-body">
                            <div class="location-url">
                                <i class="fas fa-map-marker-alt"></i>
                                <a href="${location.location_url}" target="_blank">View on Map</a>
                            </div>
                            <div class="location-actions">
                                <button class="btn btn-sm btn-outline-primary" onclick="editLocation(${location.id}, '${location.location_name}', '${location.location_url}')">
                                    <i class="fas fa-edit"></i> Edit
                                </button>
                                <button class="btn btn-sm btn-outline-danger" onclick="deleteLocation(${location.id})">
                                    <i class="fas fa-trash"></i> Delete
                                </button>
                            </div>
                        </div>
                    </div>
                `;
                
                locationsGrid.appendChild(locationCard);
            });
        }

        // Update statistics
        function updateStats(locations) {
            document.getElementById('totalLocations').textContent = locations.length;
            // Assuming all locations are active since the API doesn't provide status
            document.getElementById('activeLocations').textContent = locations.length;
        }

        // Setup event listeners
        function setupEventListeners() {
            // Search functionality
            document.getElementById('searchLocations').addEventListener('input', function(e) {
                const searchTerm = e.target.value.toLowerCase();
                // In a real app, you would filter the locations array here
                console.log('Searching for:', searchTerm);
            });
            
            // Form submissions
            document.getElementById('addLocationForm').addEventListener('submit', function(e) {
                e.preventDefault();
                const locationName = document.getElementById('locationName').value;
                const locationUrl = document.getElementById('locationUrl').value;
                
                // Create new location object
                const newLocation = {
                    location_name: locationName,
                    location_url: locationUrl
                };
                
                // Send POST request to server
              fetch(`${base_url}washing/points/add/`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(newLocation)
                })
                .then(response => {
                    if (!response.ok) {
                         createToast('Failed to add location', 'error');
                    }
                    return response.json();
                })
                .then(data => {
                     createToast('Location added successfully!', 'success');
                    bootstrap.Modal.getInstance(document.getElementById('addLocationModal')).hide();
                    document.getElementById('addLocationForm').reset();
                    loadWashPoints(); // Refresh the list
                })
                .catch(error => {
                    console.error('Error adding location:', error);
                    createToast('Failed to add location', 'error');
                });
            });
            
            document.getElementById('editLocationForm').addEventListener('submit', function(e) {
                e.preventDefault();
                const locationId = document.getElementById('editLocationId').value;
                const locationName = document.getElementById('editLocationName').value;
                const locationUrl = document.getElementById('editLocationUrl').value;
                
                // Create updated location object
                const updatedLocation = {
                    location_name: locationName,
                    location_url: locationUrl
                };
                
                // Send PUT request to server
                fetch(`${base_url}washing/points/update/${locationId}/`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(updatedLocation)
                })
                .then(response => {
                    if (!response.ok) {
                        throw new Error('Failed to update location');
                    }
                    return response.json();
                })
                .then(data => {
                     createToast('Location updated successfully!', 'success');
                    bootstrap.Modal.getInstance(document.getElementById('editLocationModal')).hide();
                    loadWashPoints(); // Refresh the list
                })
                .catch(error => {
                    console.error('Error updating location:', error);
                     createToast('Failed to update location', 'error');
                });
            });
        }

        // Edit location
        function editLocation(id, name, url) {
            document.getElementById('editLocationId').value = id;
            document.getElementById('editLocationName').value = name;
            document.getElementById('editLocationUrl').value = url;
            
            new bootstrap.Modal(document.getElementById('editLocationModal')).show();
        }

        // Delete location
        
        async function deleteLocation(id) {
            if (confirm('Are you sure you want to delete this location?')) {
                
            try {
                  const serverResponse=await fetch(`${base_url}washing/points/delete-location/`, {
                    method: 'POST',
                     headers: {
                    'Content-Type': 'application/json'
                },
                    body:JSON.stringify({id}),
                   
                })
                const responseData=await serverResponse.json()

                if(responseData.success){
                     createToast("Washing point deleted", 'success');
                    loadWashPoints(); // Refresh the list
                }
            
               } catch (error) {
                console.error('Error deleting location:', error);
                createToast('Failed to delete location', 'error');
           }

/*
                fetch(`${base_url}washing/points/delete/`, {
                    method: 'POST',
                    body:JSON.stringify({id})
                })
                .then(response => {
                    if (!response.ok) {
                        throw new Error('Failed to delete location');
                    }
                    createToast('Location deleted successfully!', 'success');
                    loadWashPoints(); // Refresh the list
                })
                .catch(error => {
                    console.error('Error deleting location:', error);
                     createToast('Failed to delete location', 'error');
                });*/
            }
        }

        // Show toast notification
        function showToast(message, type = 'info') {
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
   