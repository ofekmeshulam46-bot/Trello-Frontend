
import { useState, useEffect } from 'react'
import { useSelector } from 'react-redux'

export function UserAvatar({
    user,
    size = 32,
    className = ''
}) {
    const [imageFailed, setImageFailed] = useState(false)

    const users = useSelector(state => state.userModule.users)

    const fullUser = (users || []).find(
        item => String(item._id) === String(user?._id)
    )

    const imageUrl = fullUser?.imgUrl || user?.imgUrl
    const fullname = fullUser?.fullname || user?.fullname || 'Unknown user'

    
    useEffect(() => {
        setImageFailed(false)
    }, [imageUrl])

    const initials = fullname
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(word => word.charAt(0).toUpperCase())
        .join('')

    return (
        <span
            className={`user-avatar ${className}`}
            title={fullname}
            role="img"
            aria-label={fullname}
            style={{
                width: size,
                height: size,
                fontSize: size * 0.4
            }}
        >
            {imageUrl && !imageFailed ? (
                <img
                    src={imageUrl}
                    alt=""
                    onError={() => setImageFailed(true)}
                    draggable={false}
                />
            ) : (
                initials || '?'
            )}
        </span>
    )
}
