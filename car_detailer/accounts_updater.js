
        // API Endpoints
        const API2= {
            deleteAccount:`${base_url}accounts/delete/` ,
            updateProfile: `${base_url}accounts/update/`,
            uploadImage: `${base_url}accounts/update/`,
        };

        // DOM Elements
        const elements = {
            updateForm: document.getElementById('updateForm'),
            deleteAccountBtn: document.getElementById('deleteAccountBtn'),
            confirmDeleteBtn: document.getElementById('confirmDeleteBtn'),
            profileImageInput: document.getElementById('profileImageInput'),
            imageUploadArea: document.getElementById('imageUploadArea'),
            uploadPlaceholder: document.getElementById('uploadPlaceholder'),
            imagePreview: document.getElementById('imagePreview'),
            editProfileIcon: document.getElementById('editProfileIcon')
        };

        // Initialize the page
       document.addEventListener('DOMContentLoaded', () => {
           // loadUserData();
            setupEventListeners();
        });
      
        // Setup event listeners
        function setupEventListeners() {
            // Image upload
            elements.editProfileIcon.addEventListener('click', () => elements.profileImageInput.click());
            elements.imageUploadArea.addEventListener('click', () => elements.profileImageInput.click());
            elements.profileImageInput.addEventListener('change', handleImageUpload);

            // Form submission
            elements.updateForm.addEventListener('submit', handleProfileUpdate);

            // Delete account
            elements.deleteAccountBtn.addEventListener('click', () => {
                new bootstrap.Modal(document.getElementById('deleteModal')).show();
            });
            elements.confirmDeleteBtn.addEventListener('click', handleAccountDeletion);
        }


        

        // Handle image upload
async function handleImageUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file
    const validTypes = ['image/jpeg', 'image/png', 'image/gif'];
    const maxSize = 5 * 1024 * 1024; // 5MB

    if (!validTypes.includes(file.type)) {
        createToast('Invalid file type. Please upload JPG, PNG or GIF.', 'error');
        return;
    }

    if (file.size > maxSize) {
        createToast('File size exceeds 5MB limit.', 'error');
        return;
    }

    // Show preview
    const reader = new FileReader();
    reader.onload = function(e) {
        elements.imagePreview.src = e.target.result;
        elements.imagePreview.style.display = 'block';
        elements.uploadPlaceholder.style.display = 'none';
    };
    reader.readAsDataURL(file);

    // Upload to server
    try {
        const formData = new FormData();
        formData.append('image', file);
        const token = localStorage.getItem("token");
        
        const response = await fetch(API2.uploadImage, {
            method: 'POST',
            headers: {
                "Authorization": `Bearer ${token}`,
                // Don't set Content-Type header - let the browser set it automatically with the boundary
            },
            body: formData
        });

        const data = await response.json();
        
        if (response.ok) {
            if(data.success){
                createToast(data.message, 'success');
                // Update profile picture if URL is returned
                document.getElementById('updateForm').reset()
                document.getElementById('imageUploadArea').textContent=''
                loadUserDetails()

                if (data.img_url) {
                    document.querySelectorAll('.userProfile').forEach(el => el.src = data.img_url);
                }
            } else {
                createToast(data.message || 'Profile image not updated!', 'error');
            }
        } else {
            throw new Error(data.message || 'Failed to upload image');
        }
    } catch (error) {
        createToast(error.message || 'Error uploading image', 'error');
        console.error('Upload error:', error);
    }
}












        // Handle profile update
        async function handleProfileUpdate(e) {
            e.preventDefault();
            
            const name = document.getElementById('updateName').value.trim();
         

                let contact = document.getElementById('updateContact').value.trim();
if(contact){

// Validate and convert to 254 format
if (/^(07|01)\d{8}$/.test(contact)) {
    contact = '254' + contact.slice(1); // Remove leading 0 and add 254
} else if (!/^254[17]\d{7}$/.test(contact)) {
    createToast('Invalid contact. Use 07/01 or 2541/2547 followed by 8 digits.', 'error');
    return;
}
}

// Now `contact` is guaranteed to be in 254 format
console.log("Converted contact:", contact);

            
            // Prepare update data
            const updateData = {};
           // if (name && name !== userData.name)
            updateData.name = name;
            //if (contact && contact !== userData.contact) 
            updateData.contact = contact;
            
            if (Object.keys(updateData).length === 0) {
                createToast('No changes detected.', 'error');
                return;
            }
            
            try {
                const token = localStorage.getItem("token");
                const response = await fetch(API2.updateProfile, {
                    method: 'POST',
                    headers: {
                         "Authorization": `Bearer ${token}`,
                          "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        //userId: userData.id,
                        ...updateData
                    })
                });
                console.log(updateData)
               const data = await response.json();
                if (data.success==true) {
                    
                    
                   loadUserDetails()
                   createToast(data.message, 'success');
                     document.getElementById('updateForm').reset()

                    
                   // createToast('Profile updated!', 'success');
                } else {
                    createToast(data.message,'error');
                }
            } catch (error) {
                createToast('Error updating profile', 'error');
                console.error('Update error:', error);
            }
        }

        // Handle account deletion
        async function handleAccountDeletion() {
            try {
                const token = localStorage.getItem("token");
                const response = await fetch(API2.deleteAccount, {
                    method: 'DELETE',
                     headers: {
                         "Authorization": `Bearer ${token}`,
                          "Content-Type": "application/json"
                    },
                    //body: JSON.stringify({
                        //userId: userData.id
                   // })
                });
                 const data = await response.json();

                if (response.ok) {
                    createToast(data.message||'Account deleted', 'success');
                    localStorage.removeItem('userProfileData');
                    setTimeout(() => window.location.href = '../index.html', 1500);
                } else {
                    throw new Error('Failed to delete account');
                }
            } catch (error) {
                createToast('Error deleting account', 'error');
                console.error('Deletion error:', error);
            }
        }
