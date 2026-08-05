package com.freshai.app.ui.adapter

import android.view.LayoutInflater
import android.view.ViewGroup
import androidx.core.content.ContextCompat
import androidx.recyclerview.widget.RecyclerView
import com.freshai.app.R
import com.freshai.app.data.model.UserScanItem
import com.freshai.app.databinding.ItemRecentScanBinding

class RecentScansAdapter(
    private var items: List<UserScanItem> = emptyList()
) : RecyclerView.Adapter<RecentScansAdapter.ViewHolder>() {

    fun updateData(newItems: List<UserScanItem>) {
        items = newItems
        notifyDataSetChanged()
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): ViewHolder {
        val binding = ItemRecentScanBinding.inflate(
            LayoutInflater.from(parent.context), parent, false
        )
        return ViewHolder(binding)
    }

    override fun onBindViewHolder(holder: ViewHolder, position: Int) {
        holder.bind(items[position])
    }

    override fun getItemCount(): Int = items.size

    class ViewHolder(private val binding: ItemRecentScanBinding) :
        RecyclerView.ViewHolder(binding.root) {

        fun bind(item: UserScanItem) {
            binding.tvFoodName.text = item.foodName
            binding.tvEmoji.text = if (item.emoji.isNotEmpty()) item.emoji else "🥗"
            binding.tvMeta.text = "${item.category} • ${item.shelfDays} days shelf"

            binding.tvBadge.text = item.status
            val context = binding.root.context
            when (item.status.lowercase()) {
                "fresh" -> {
                    binding.tvBadge.background = ContextCompat.getDrawable(context, R.drawable.bg_badge_fresh)
                    binding.tvBadge.setTextColor(ContextCompat.getColor(context, R.color.status_fresh_text))
                }
                "aging", "expiring" -> {
                    binding.tvBadge.background = ContextCompat.getDrawable(context, R.drawable.bg_badge_aging)
                    binding.tvBadge.setTextColor(ContextCompat.getColor(context, R.color.status_aging_text))
                }
                else -> {
                    binding.tvBadge.background = ContextCompat.getDrawable(context, R.drawable.bg_badge_spoiled)
                    binding.tvBadge.setTextColor(ContextCompat.getColor(context, R.color.status_spoiled_text))
                }
            }
        }
    }
}
