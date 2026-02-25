from flask import Flask, request
from flask_socketio import SocketIO, emit, join_room, leave_room
import uuid

app = Flask(__name__)
socketio = SocketIO(app, cors_allowed_origins="*")

users = {} # id -> sid
queue = []

@socketio.on('register')
def register(data):
    users[data['id']] = request.sid

@socketio.on('find_match')
def find_match():
    sid = request.sid
    # Remove from queue if already there to avoid duplicates
    if sid in queue: queue.remove(sid)
    
    if queue:
        partner_sid = queue.pop(0)
        room_id = str(uuid.uuid4())
        
        join_room(room_id, sid=sid)
        join_room(room_id, sid=partner_sid)
        
        # Assign roles for WebRTC handshake
        emit('match_found', {'room': room_id, 'role': 'initiator'}, room=sid)
        emit('match_found', {'room': room_id, 'role': 'receiver'}, room=partner_sid)
    else:
        queue.append(sid)
        emit('waiting')

@socketio.on('signal')
def signal(data):
    # Forward WebRTC signaling data to the other person in the room
    emit('signal', data, room=data['room'], skip_sid=request.sid)

@socketio.on('skip')
def skip(data):
    if data.get('room'):
        leave_room(data['room'])
    # After leaving, the frontend will automatically call find_match again

if __name__ == '__main__':
    socketio.run(app)