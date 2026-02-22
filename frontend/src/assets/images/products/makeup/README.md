# Makeup Product Images

Place default/static makeup product images here.

These images are **bundled with the React app** at build time.

## Usage

```jsx
import lipstickImg from './lipstick.jpg';
<img src={lipstickImg} alt="Lipstick" />
```

## Suggested images
- `lipstick.jpg`
- `foundation.jpg`
- `eyeshadow.jpg`
- `mascara.jpg`
- `blush.jpg`
- `concealer.jpg`

> Note: Admin-uploaded product images are stored in `backend/uploads/products/`
> and served via `http://localhost:5000/uploads/products/<filename>`
