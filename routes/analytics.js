// In your analytics route, e.g., routes/analytics.js
const router = require('express').Router();

router.get('/user/:userId', async (req, res) => {
  // Replace this dummy with your real DB visitor aggregation:
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const analytics = days.map((day, i) => ({
    day,
    profileViews: Math.floor(Math.random() * 30 + 5),
    postViews: Math.floor(Math.random() * 35 + 8),
  }));
  res.json(analytics);
});
module.exports = router;
