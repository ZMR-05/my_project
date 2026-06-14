import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { Alert } from 'react-native';

// Import all mock data as initial data
import { secondHandItems as initialSecondHand, restaurants, expressOrders as initialExpress, lostFoundItems as initialLostFound, socialUsers, carpoolItems as initialCarpool, partTimeJobs, campusNews, currentUser as initialUser } from '../data/mockData';

const AppContext = createContext(null);

// Simple in-memory storage with JSON serialization
const storage = {
  data: {},
  get(key) {
    try { return this.data[key] ? JSON.parse(this.data[key]) : null; } catch { return null; }
  },
  set(key, value) {
    try { this.data[key] = JSON.stringify(value); } catch {}
  },
  remove(key) { delete this.data[key]; },
};

export function AppProvider({ children }) {
  // === User State ===
  const [user, setUser] = useState(() => storage.get('user') || initialUser);

  // === Second Hand Items ===
  const [secondHandItems, setSecondHandItems] = useState(() => storage.get('secondHandItems') || initialSecondHand);
  const [favorites, setFavorites] = useState(() => storage.get('favorites') || []);

  // === Express Orders ===
  const [expressOrders, setExpressOrders] = useState(() => storage.get('expressOrders') || initialExpress);

  // === Lost & Found ===
  const [lostFoundItems, setLostFoundItems] = useState(() => storage.get('lostFoundItems') || initialLostFound);

  // === Social / Friends ===
  const [likedUsers, setLikedUsers] = useState(() => storage.get('likedUsers') || []);
  const [followedUsers, setFollowedUsers] = useState(() => storage.get('followedUsers') || []);

  // === Carpool / Group Buy ===
  const [carpoolItems, setCarpoolItems] = useState(() => storage.get('carpoolItems') || initialCarpool);

  // === Jobs ===
  const [appliedJobs, setAppliedJobs] = useState(() => storage.get('appliedJobs') || []);

  // === Food / Cart ===
  const [cartItems, setCartItems] = useState(() => storage.get('cartItems') || []);
  const [orders, setOrders] = useState(() => storage.get('orders') || []);

  // === Messages ===
  const [messages, setMessages] = useState(() => storage.get('messages') || [
    { id: '1', type: 'system', title: '系统通知', content: '欢迎使用校园一键通！', time: Date.now() - 60000, unread: true, avatar: 'bell' },
  ]);

  // === Posts (user created content) ===
  const [userPosts, setUserPosts] = useState(() => storage.get('userPosts') || []);

  // === Browse History ===
  const [browseHistory, setBrowseHistory] = useState(() => storage.get('browseHistory') || [
    { id: 'bh_1', title: '九成新考研英语全套资料', type: 'secondhand', price: 45, time: '10分钟前' },
    { id: 'bh_2', title: '中通快递代取（小件）', type: 'express', reward: 3, time: '30分钟前' },
    { id: 'bh_3', title: '校园卡丢失（图书馆）', type: 'lostfound', time: '1小时前' },
    { id: 'bh_4', title: '周五回家拼车（3缺1）', type: 'carpool', cost: 25, time: '2小时前' },
    { id: 'bh_5', title: '奶茶店拼团（第二杯半价）', type: 'groupbuy', groupPrice: 12, time: '3小时前' },
  ]);

  // === Addresses ===
  const [addresses, setAddresses] = useState(() => storage.get('addresses') || []);
  const [defaultAddressId, setDefaultAddressId] = useState(() => storage.get('defaultAddressId') || null);

  // === Chat Messages ===
  const [chatMessages, setChatMessages] = useState(() => storage.get('chatMessages') || []);
  const [chatConversations, setChatConversations] = useState(() => storage.get('chatConversations') || []);

  // Persist to storage on change
  useEffect(() => { storage.set('user', user); }, [user]);
  useEffect(() => { storage.set('secondHandItems', secondHandItems); }, [secondHandItems]);
  useEffect(() => { storage.set('favorites', favorites); }, [favorites]);
  useEffect(() => { storage.set('expressOrders', expressOrders); }, [expressOrders]);
  useEffect(() => { storage.set('lostFoundItems', lostFoundItems); }, [lostFoundItems]);
  useEffect(() => { storage.set('likedUsers', likedUsers); }, [likedUsers]);
  useEffect(() => { storage.set('followedUsers', followedUsers); }, [followedUsers]);
  useEffect(() => { storage.set('carpoolItems', carpoolItems); }, [carpoolItems]);
  useEffect(() => { storage.set('appliedJobs', appliedJobs); }, [appliedJobs]);
  useEffect(() => { storage.set('cartItems', cartItems); }, [cartItems]);
  useEffect(() => { storage.set('orders', orders); }, [orders]);
  useEffect(() => { storage.set('messages', messages); }, [messages]);
  useEffect(() => { storage.set('userPosts', userPosts); }, [userPosts]);
  useEffect(() => { storage.set('browseHistory', browseHistory); }, [browseHistory]);
  useEffect(() => { storage.set('addresses', addresses); }, [addresses]);
  useEffect(() => { storage.set('defaultAddressId', defaultAddressId); }, [defaultAddressId]);
  useEffect(() => { storage.set('chatMessages', chatMessages); }, [chatMessages]);
  useEffect(() => { storage.set('chatConversations', chatConversations); }, [chatConversations]);

  // === Message Actions (defined early for use by other actions) ===
  const addMessage = useCallback((type, title, content) => {
    setMessages(prev => [{ id: `msg_${Date.now()}`, type, title, content, time: Date.now(), unread: true, avatar: type === 'system' ? 'bell' : type === 'trade' ? 'cart' : type === 'social' ? 'chatbubble' : 'calendar' }, ...prev]);
  }, []);

  // === Second Hand Actions ===
  const toggleFavorite = useCallback((itemId) => {
    setFavorites(prev =>
      prev.includes(itemId) ? prev.filter(id => id !== itemId) : [...prev, itemId]
    );
  }, []);

  const isFavorited = useCallback((itemId) => favorites.includes(itemId), [favorites]);

  const addSecondHandItem = useCallback((item) => {
    const newItem = { ...item, id: `sh_${Date.now()}`, seller: { name: user.name, avatar: 'myavatar', college: user.college }, time: '刚刚', likes: 0 };
    setSecondHandItems(prev => [newItem, ...prev]);
    setUserPosts(prev => [...prev, { ...newItem, type: 'secondhand' }]);
    addMessage('system', '二手交易', `您发布的"${item.title}"已上架`);
    return newItem;
  }, [user.name, user.college]);

  // === Express Actions ===
  const addExpressOrder = useCallback((order) => {
    const newOrder = { ...order, id: `exp_${Date.now()}`, status: 'pending', createTime: '刚刚', requester: { name: user.name, avatar: 'myavatar', phone: user.phone } };
    setExpressOrders(prev => [newOrder, ...prev]);
    addMessage('system', '快递代拿', `您的快递代拿需求已发布`);
    return newOrder;
  }, [user.name, user.phone]);

  const acceptExpressOrder = useCallback((orderId) => {
    setExpressOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'accepted', acceptor: user.name } : o));
    const order = expressOrders.find(o => o.id === orderId);
    if (order) {
      addMessage('trade', '快递代拿', `您已接单：${order.courier} ${order.pickupCode}`);
    }
  }, [expressOrders, user.name]);

  // === Lost & Found Actions ===
  const addLostFoundItem = useCallback((item) => {
    const newItem = { ...item, id: `lf_${Date.now()}`, resolved: false, reporter: { name: user.name, avatar: 'myavatar' }, date: new Date().toISOString().split('T')[0] };
    setLostFoundItems(prev => [newItem, ...prev]);
    addMessage('system', '失物招领', `您的${item.type === 'lost' ? '寻物' : '招领'}信息已发布`);
    return newItem;
  }, [user.name]);

  const resolveLostFound = useCallback((itemId) => {
    setLostFoundItems(prev => prev.map(i => i.id === itemId ? { ...i, resolved: true } : i));
  }, []);

  // === Social Actions ===
  const toggleLikeUser = useCallback((userId) => {
    setLikedUsers(prev =>
      prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]
    );
  }, []);

  const toggleFollowUser = useCallback((userId) => {
    setFollowedUsers(prev =>
      prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]
    );
  }, []);

  const isLikedUser = useCallback((userId) => likedUsers.includes(userId), [likedUsers]);
  const isFollowedUser = useCallback((userId) => followedUsers.includes(userId), [followedUsers]);

  // === Carpool Actions ===
  const joinCarpool = useCallback((itemId) => {
    setCarpoolItems(prev => prev.map(i => i.id === itemId ? { ...i, currentPassengers: Math.min((i.currentPassengers || 0) + 1, i.seats) } : i));
    addMessage('system', '拼车拼团', '您已成功加入拼车');
  }, []);

  const joinGroupBuy = useCallback((itemId) => {
    setCarpoolItems(prev => prev.map(i => i.id === itemId ? { ...i, currentPeople: Math.min((i.currentPeople || 0) + 1, i.minPeople) } : i));
    addMessage('system', '拼车拼团', '您已成功参团');
  }, []);

  const addCarpoolItem = useCallback((item) => {
    const newItem = { ...item, id: `cp_${Date.now()}`, creator: { name: user.name, avatar: 'myavatar' }, createTime: '刚刚' };
    setCarpoolItems(prev => [newItem, ...prev]);
    addMessage('system', '拼车拼团', `您的${item.type === 'carpool' ? '拼车' : '拼团'}信息已发布`);
    return newItem;
  }, [user.name]);

  // === Group Buy Actions ===
  const addGroupBuyItem = useCallback((item) => {
    const newItem = { ...item, id: `gb_${Date.now()}`, creator: { name: user.name, avatar: 'myavatar' }, createTime: '刚刚', currentPeople: 1 };
    setCarpoolItems(prev => [newItem, ...prev]);
    addMessage('system', '拼车拼团', `您的拼团信息"${item.title}"已发布`);
    return newItem;
  }, [user.name]);

  // === Job Actions ===
  const addJobItem = useCallback((item) => {
    const newItem = { ...item, id: `job_${Date.now()}`, publisher: { name: user.name, avatar: 'myavatar', college: user.college }, publishTime: '刚刚', applicants: 0 };
    setUserPosts(prev => [...prev, { ...newItem, type: 'job' }]);
    addMessage('system', '兼职信息', `您的兼职招聘"${item.title}"已发布`);
    return newItem;
  }, [user.name, user.college]);

  // === Job Actions ===
  const applyJob = useCallback((jobId) => {
    if (appliedJobs.includes(jobId)) return;
    setAppliedJobs(prev => [...prev, jobId]);
    const job = partTimeJobs.find(j => j.id === jobId);
    if (job) {
      addMessage('system', '兼职信息', `您已申请"${job.title}"，请等待回复`);
    }
  }, [appliedJobs]);

  const isAppliedJob = useCallback((jobId) => appliedJobs.includes(jobId), [appliedJobs]);

  // === Food / Cart Actions ===
  const addToCart = useCallback((restaurantId, menuItem) => {
    setCartItems(prev => {
      const existing = prev.find(i => i.restaurantId === restaurantId && i.menuItem.id === menuItem.id);
      if (existing) {
        return prev.map(i => i.restaurantId === restaurantId && i.menuItem.id === menuItem.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { restaurantId, menuItem, quantity: 1 }];
    });
  }, []);

  const removeFromCart = useCallback((restaurantId, menuId) => {
    setCartItems(prev => prev.filter(i => !(i.restaurantId === restaurantId && i.menuItem.id === menuId)));
  }, []);

  const updateCartQuantity = useCallback((restaurantId, menuId, quantity) => {
    if (quantity <= 0) { removeFromCart(restaurantId, menuId); return; }
    setCartItems(prev => prev.map(i => i.restaurantId === restaurantId && i.menuItem.id === menuId ? { ...i, quantity } : i));
  }, [removeFromCart]);

  const getCartTotal = useCallback(() => cartItems.reduce((sum, i) => sum + i.menuItem.price * i.quantity, 0), [cartItems]);
  const getCartCount = useCallback(() => cartItems.reduce((sum, i) => sum + i.quantity, 0), [cartItems]);

  const clearCart = useCallback(() => setCartItems([]), []);

  const placeOrder = useCallback(() => {
    if (cartItems.length === 0) return null;
    const order = { id: `ord_${Date.now()}`, items: [...cartItems], total: getCartTotal(), status: 'pending', time: new Date().toISOString().split('T')[0] };
    setOrders(prev => [order, ...prev]);
    clearCart();
    addMessage('system', '校内点餐', `订单已提交！合计 ¥${order.total.toFixed(2)}`);
    return order;
  }, [cartItems, getCartTotal, clearCart]);

  const markMessageRead = useCallback((msgId) => {
    setMessages(prev => prev.map(m => m.id === msgId ? { ...m, unread: false } : m));
  }, []);

  const markAllMessagesRead = useCallback(() => {
    setMessages(prev => prev.map(m => ({ ...m, unread: false })));
  }, []);

  const getUnreadCount = useCallback(() => messages.filter(m => m.unread).length, [messages]);

  // === Browse History Actions ===
  const addBrowseRecord = useCallback((record) => {
    setBrowseHistory(prev => {
      const filtered = prev.filter(r => r.id !== record.id);
      return [record, ...filtered].slice(0, 50);
    });
  }, []);

  const clearBrowseHistory = useCallback(() => {
    setBrowseHistory([]);
  }, []);

  // === Chat Actions ===
  const sendChatMessage = useCallback((receiverId, content) => {
    const newMessage = {
      id: `chat_${Date.now()}`,
      senderId: user.id,
      senderName: user.name,
      receiverId,
      content,
      time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
      read: false,
    };
    setChatMessages(prev => [...prev, newMessage]);

    // Update or create conversation
    setChatConversations(prev => {
      const existingIndex = prev.findIndex(c =>
        c.participants.some(p => p.id === receiverId)
      );
      const otherUser = socialUsers.find(u => u.id === receiverId);
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          messages: [...updated[existingIndex].messages, newMessage],
        };
        return updated;
      }
      return [...prev, {
        id: `conv_${Date.now()}`,
        participants: [{ id: user.id, name: user.name }, otherUser || { id: receiverId, name: '未知用户' }],
        messages: [newMessage],
      }];
    });
  }, [user.id, user.name, socialUsers]);

  const markChatRead = useCallback((senderId) => {
    setChatMessages(prev => prev.map(m =>
      m.senderId === senderId && m.receiverId === user.id ? { ...m, read: true } : m
    ));
  }, [user.id]);

  const getUnreadChatCount = useCallback(() => {
    return chatMessages.filter(m => m.receiverId === user.id && !m.read).length;
  }, [chatMessages, user.id]);

  // === Generic Post (for PostScreen) ===
  const createPost = useCallback((postType, data) => {
    switch (postType) {
      case 'secondhand': {
        const newItem = { ...data, id: `sh_${Date.now()}`, seller: { name: user.name, avatar: 'myavatar', college: user.college }, time: '刚刚', likes: 0 };
        setSecondHandItems(prev => [newItem, ...prev]);
        setUserPosts(prev => [...prev, { ...newItem, type: 'secondhand' }]);
        addMessage('system', '二手交易', `您发布的"${data.title}"已上架`);
        return newItem;
      }
      case 'express': {
        const newOrder = { ...data, id: `exp_${Date.now()}`, status: 'pending', createTime: '刚刚', requester: { name: user.name, avatar: 'myavatar', phone: user.phone } };
        setExpressOrders(prev => [newOrder, ...prev]);
        addMessage('system', '快递代拿', `您的快递代拿需求已发布`);
        return newOrder;
      }
      case 'lostfound': {
        const newItem = { ...data, id: `lf_${Date.now()}`, resolved: false, reporter: { name: user.name, avatar: 'myavatar' }, date: new Date().toISOString().split('T')[0] };
        setLostFoundItems(prev => [newItem, ...prev]);
        addMessage('system', '失物招领', `您的${data.type === 'lost' ? '寻物' : '招领'}信息已发布`);
        return newItem;
      }
      case 'carpool': {
        const newItem = { ...data, id: `cp_${Date.now()}`, creator: { name: user.name, avatar: 'myavatar' }, createTime: '刚刚' };
        setCarpoolItems(prev => [newItem, ...prev]);
        addMessage('system', '拼车拼团', `您的拼车信息已发布`);
        return newItem;
      }
      case 'groupbuy': {
        const newItem = { ...data, id: `gb_${Date.now()}`, creator: { name: user.name, avatar: 'myavatar' }, createTime: '刚刚', currentPeople: 1 };
        setCarpoolItems(prev => [newItem, ...prev]);
        addMessage('system', '拼车拼团', `您的拼团信息"${data.title}"已发布`);
        return newItem;
      }
      case 'job': {
        const newItem = { ...data, id: `job_${Date.now()}`, publisher: { name: user.name, avatar: 'myavatar', college: user.college }, publishTime: '刚刚', applicants: 0 };
        setUserPosts(prev => [...prev, { ...newItem, type: 'job' }]);
        addMessage('system', '兼职信息', `您的兼职招聘"${data.title}"已发布`);
        return newItem;
      }
      default: {
        const post = { ...data, id: `post_${Date.now()}`, type: postType, creator: { name: user.name, avatar: 'myavatar' }, createTime: '刚刚' };
        setUserPosts(prev => [...prev, post]);
        return post;
      }
    }
  }, [user.name, user.college, user.phone]);

  const value = {
    // Data
    user, setUser,
    secondHandItems, favorites,
    expressOrders,
    lostFoundItems,
    socialUsers,
    carpoolItems,
    partTimeJobs,
    campusNews,
    cartItems, orders,
    messages,
    userPosts,
    likedUsers, followedUsers,
    appliedJobs,
    browseHistory,
    addresses, setAddresses,
    defaultAddressId, setDefaultAddressId,
    // Chat
    chatMessages, chatConversations,
    // Second Hand
    toggleFavorite, isFavorited, addSecondHandItem,
    // Express
    addExpressOrder, acceptExpressOrder,
    // Lost & Found
    addLostFoundItem, resolveLostFound,
    // Social
    toggleLikeUser, toggleFollowUser, isLikedUser, isFollowedUser,
    // Carpool
    joinCarpool, joinGroupBuy, addCarpoolItem, addGroupBuyItem,
    // Jobs
    applyJob, isAppliedJob, addJobItem,
    // Cart
    addToCart, removeFromCart, updateCartQuantity, getCartTotal, getCartCount, clearCart, placeOrder,
    // Messages
    addMessage, markMessageRead, markAllMessagesRead, getUnreadCount,
    // Chat
    sendChatMessage, markChatRead, getUnreadChatCount,
    // Browse History
    addBrowseRecord, clearBrowseHistory,
    // Generic
    createPost,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}

export default AppContext;
