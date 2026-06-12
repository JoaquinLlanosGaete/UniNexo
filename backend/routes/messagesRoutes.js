const express = require('express');
const {
  listConversations,
  openConversationFromPublication,
  getConversationMessages,
  sendReplyInConversation,
  leaveConversation,
  reportConversation,
} = require('../controllers/messagesController');
const { auth } = require('../middleware/auth');

const router = express.Router();

router.get('/conversations', auth, listConversations);
router.post('/conversations', auth, openConversationFromPublication);
router.get('/conversations/:id/messages', auth, getConversationMessages);
router.post('/conversations/:id/messages', auth, sendReplyInConversation);
router.delete('/conversations/:id', auth, leaveConversation);
router.post('/conversations/:id/report', auth, reportConversation);

module.exports = router;
