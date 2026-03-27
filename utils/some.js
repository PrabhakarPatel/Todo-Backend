const asyncHandler = (fn) => {
  return async function wrappedHandler(req, res, next) {
    try {
      console.log("👉 wrappedHandler start");
      return await fn(req, res, next);
    } catch (error) {
      console.log("❌ Error caught");
      return next(error);
    }
  };
};

// 👇 tumhara original function
const loginUser = async (req, res, next) => {
  console.log("✅ loginUser called");
  res.message = "Login successful";
};

// 👇 fake next function
const next = (err) => {
  console.log("🔥 Error passed to next:", err.message);
};

// 👇 Step 1: wrap function
const wrapped = asyncHandler(loginUser);

console.log("📦 Wrapped function created");

// 👇 Step 2: manually call (Express ki jagah)
wrapped({}, {}, next);
