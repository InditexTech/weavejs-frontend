// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

import { WeaveUser } from "@inditextech/weave-types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { getInitials } from "@/components/utils/users";

type CommentAvatarProps = {
  user?: WeaveUser;
  className?: string;
};

export const CommentAvatar = ({
  user,
  className,
}: Readonly<CommentAvatarProps>) => {
  const name = user?.name ?? "";

  return (
    <Avatar
      title={name || undefined}
      className={cn(
        "size-[32px] shrink-0 bg-muted font-light text-[13px] leading-[18px] border-[0.5px] border-[#c9c9c9]",
        className,
      )}
    >
      {user?.image ? (
        <AvatarImage src={user.image} alt="" referrerPolicy="no-referrer" />
      ) : null}
      <AvatarFallback className="bg-transparent">
        {getInitials(name)}
      </AvatarFallback>
    </Avatar>
  );
};
