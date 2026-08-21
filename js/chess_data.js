export const chessPiecesData = {
  pawn: {
    name: "Pawn (P)",
    desc: "Moves straight forward 1 square, with an optional 2-square advance on its very first move. Captures 1 square diagonally forward. Special rules include 'En Passant' and 'Pawn Promotion' upon reaching the 8th rank.",
    model: "models/chess_pawn.glb",
    img: "src/pawn.png",
    moveMedia: "src/moves/pawn_move.mp4" // 或 "src/moves/pawn_move.gif"
  },
  knight: {
    name: "Knight (N)",
    desc: "Moves in an 'L-shape' (2 squares along a rank/file, then 1 square perpendicular). The only piece on the board capable of jumping over other pieces.",
    model: "models/chess_knight.glb",
    img: "src/knight.png",
    moveMedia: "src/moves/knight_move.mp4"
  },
  bishop: {
    name: "Bishop (B)",
    desc: "Moves diagonally across any number of unoccupied squares. Light-squared and Dark-squared Bishops remain bound to their starting color throughout the game.",
    model: "models/chess_bishop.glb",
    img: "src/bishop.png",
    moveMedia: "src/moves/bishop_move.mp4"
  },
  rook: {
    name: "Rook (R)",
    desc: "Moves horizontally or vertically across any number of unoccupied squares. Partners with the King to perform Castling.",
    model: "models/chess_rook.glb",
    img: "src/rook.png",
    moveMedia: "src/moves/rook_move.mp4"
  },
  queen: {
    name: "Queen (Q)",
    desc: "The most powerful piece on the board. Moves horizontally, vertically, or diagonally across any number of unoccupied squares.",
    model: "models/chess_queen.glb",
    img: "src/queen.png",
    moveMedia: "src/moves/queen_move.mp4"
  },
  king: {
    name: "King (K)",
    desc: "The vital centerpiece of the game. Moves exactly 1 square in any direction. Cannot move into check. Game ends immediately on Checkmate.",
    model: "models/chess_king.glb",
    img: "src/king.png",
    moveMedia: "src/moves/king_move.mp4"
  }
};