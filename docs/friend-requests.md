## friend request table:

- design:
  {senderId,receiverId,createdAt}

- store requests came from users to get approval/decline by another user.
- get all requests from a user.

- get approved:
    - remove the request from the table.
    - add the user to the friend list table.
        - block the user add to blacklist table.
        - unfriend the user.

- get declined:
    - remove the request from the table.
    - block the user add to blacklist table.

## blacklist table:

- store all blocked users. => [{userId,blockedUser,createdAt}]

## friends list table:

- store all friends of a user. => [{userId, friendId,createdAt},{userId, friendId,createdAt}]