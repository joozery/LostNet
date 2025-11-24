// Convert snake_case to camelCase
export const toCamelCase = (str) => {
  return str.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
};

// Convert object keys from snake_case to camelCase
export const keysToCamelCase = (obj) => {
  if (!obj || typeof obj !== 'object') return obj;
  
  if (Array.isArray(obj)) {
    return obj.map(item => keysToCamelCase(item));
  }
  
  const camelObj = {};
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      let camelKey = toCamelCase(key);
      
      // Special mappings
      const mappings = {
        'user_id': 'ownerId',
        'sender_id': 'senderId',
        'sender_name': 'senderName',
        'sender_email': 'senderEmail',
        'chat_id': 'chatId',
        'post_id': 'postId',
        'post_title': 'postTitle',
        'post_ref': 'postRef',
        'post_type': 'postType',
        'created_at': 'createdAt',
        'updated_at': 'updatedAt',
        'is_read': 'readStatus',
        'read_at': 'readAt',
        'participant1_id': 'participant1Id',
        'participant2_id': 'participant2Id',
        'participant1_name': 'participant1Name',
        'participant2_name': 'participant2Name',
        'participant1_email': 'participant1Email',
        'participant2_email': 'participant2Email',
        'last_message': 'lastMessage',
        'image_url': 'imageUrl',
        'claimer_id': 'claimerId',
        'claimer_name': 'claimerName',
      };
      
      camelKey = mappings[key] || camelKey;
      camelObj[camelKey] = obj[key];
    }
  }
  return camelObj;
};

