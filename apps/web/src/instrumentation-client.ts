import { initBotId } from "botid/client/core";

initBotId({
  protect: [
    {
      path: "/api/site-variant",
      method: "POST",
    },
  ],
});

if (process.env.NODE_ENV === "development") void import("react-grab");
