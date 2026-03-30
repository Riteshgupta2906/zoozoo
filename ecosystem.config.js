module.exports = {
  apps: [
    {
      name: "ml_zero_interview_prod",
      script: "npm",
      args: "start",
      cwd: "/home/aicoe-user/mlzero/interview-meet",
      env: {
        NODE_ENV: "production",
        PORT: 3002,
      },
      instances: 1,
      exec_mode: "fork",
      watch: false,
      max_memory_restart: "1G",
      error_file: "./logs/main-err.log",
      out_file: "./logs/main-out.log",
      log_file: "./logs/main-combined.log",
      time: true,
    },
  ],
};
