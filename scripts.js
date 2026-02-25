// --- Updated scripts.js ---

// 1. Listen for player count updates from the server
socket.on('update_player_count', (data) => {
    document.getElementById('count-number').innerText = data.count;
});

// 2. Updated Skip Function
function skipPerson() {
    // Clear current chat
    document.getElementById('log').innerHTML = '<div style="color: gray;">Skipping... finding new match.</div>';
    
    // Reset video streams (Stop current peer connection if using WebRTC)
    if (peerConnection) {
        peerConnection.close();
        peerConnection = null;
    }
    document.getElementById('remoteVideo').srcObject = null;

    // Tell server to find a new match
    socket.emit('find_match'); 
}

// 3. Update the match found logic to clear old state
socket.on('match_found', (data) => {
    currentRoom = data.room;
    // Clear chat log for the new person
    document.getElementById('log').innerHTML = '<div style="color: #e67e22; font-weight: bold;">Connected to a new stranger!</div>';
});