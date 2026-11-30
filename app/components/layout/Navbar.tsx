import { getCurrentUser } from "@/libs/auth";
import dbConnect from "@/libs/dbConn";
import Notification from "@/models/notification";
import { NavbarClient } from "./NavbarClient";

export async function Navbar() {
  let user = null;
  let unread = 0;
  try {
    user = await getCurrentUser();
    if (user) {
      await dbConnect();
      unread = await Notification.countDocuments({ user: user._id, read: false });
    }
  } catch (err) {
    // Let Next's static-analysis signal through; only swallow real runtime failures.
    if ((err as { digest?: string })?.digest === "DYNAMIC_SERVER_USAGE") throw err;
    console.error("Navbar: failed to load session", err);
  }

  return (
    <NavbarClient
      user={
        user
          ? {
              _id: user._id,
              firstName: user.firstName,
              lastName: user.lastName,
              email: user.email,
              avatar: user.avatar,
              role: user.role,
            }
          : null
      }
      unread={unread}
    />
  );
}

export default Navbar;
